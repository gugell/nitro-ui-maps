package com.margelo.nitro.maplibre

import android.annotation.SuppressLint
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.Promise
import com.margelo.nitro.core.invoke
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState
import org.maplibre.android.MapLibre
import org.maplibre.android.camera.CameraPosition
import org.maplibre.android.camera.CameraUpdateFactory
import org.maplibre.android.geometry.LatLng
import org.maplibre.android.location.LocationComponentActivationOptions
import org.maplibre.android.location.LocationComponentOptions
import org.maplibre.android.maps.MapLibreMap
import org.maplibre.android.maps.MapView
import org.maplibre.android.maps.Style

/**
 * MapLibre Native's MapView as a NitroUI view. The map owns its gestures; this class applies the
 * props and reports camera settles and taps. Props that arrive before the map (or its style) is
 * ready are kept and applied when it is.
 */
class HybridNativeMapView private constructor(
  override val nativeState: ViewState,
  private val mapView: MapView,
) : HybridNativeMapViewSpec(), NativeView, ViewOperations by nativeState {
  private val density = mapView.resources.displayMetrics.density
  private var map: MapLibreMap? = null
  private var loadedStyle: Style? = null
  private var placedCamera = false
  private var gestureMove = false
  private var pendingLocate: PendingLocate? = null

  init {
    nativeState.bind(this)
    mapView.onCreate(null)
    mapView.addOnAttachStateChangeListener(MapLifecycle(mapView))
    mapView.getMapAsync { map -> mapReady(map) }
  }

  private fun mapReady(map: MapLibreMap) {
    this.map = map
    map.addOnCameraMoveStartedListener { reason -> gestureMove = reason == MapLibreMap.OnCameraMoveStartedListener.REASON_API_GESTURE }
    map.addOnCameraIdleListener { cameraDidSettle() }
    MapTapHandler(
      density,
      pressableLayerIds = { pressableLayerIds },
      onMarker = { id -> onMarkerPress?.invoke(id) },
      onPolyline = { id -> onPolylinePress?.invoke(id) },
      onPolygon = { id -> onPolygonPress?.invoke(id) },
      onMap = { latLng -> onMapPress?.invoke(MapCoordinate(latitude = latLng.latitude, longitude = latLng.longitude)) },
    ).attach(map)
    applyGestures()
    applyAttribution()
    applyInsets()
    applyCamera(animated = false)
    loadStyle()
  }

  // Style and data

  override var styleJSON: String = ""
    set(value) {
      if (value == field) return
      field = value
      loadStyle()
    }

  private val imageSync by lazy { MarkerImageSync(mapView.context, density) }
  private val sourceSync = GeoJsonSourceSync()
  private val filterSync = LayerFilterSync()

  override var sources: Array<MapSourceData> = emptyArray()
    set(value) {
      field = value
      sourceSync.update(value, loadedStyle)
    }

  override var images: Array<MapMarkerImage> = emptyArray()
    set(value) {
      field = value
      loadedStyle?.let { imageSync.sync(value, it) }
    }

  override var layerFilters: Array<MapLayerFilter> = emptyArray()
    set(value) {
      field = value
      loadedStyle?.let { filterSync.sync(value, it) }
    }

  override var pressableLayerIds: Array<String> = emptyArray()

  private fun loadStyle() {
    val map = map ?: return
    if (styleJSON.isEmpty()) return
    loadedStyle = null
    map.setStyle(Style.Builder().fromJson(styleJSON)) { style ->
      loadedStyle = style
      imageSync.reset()
      filterSync.reset()
      imageSync.sync(images, style)
      sourceSync.styleDidLoad(style)
      filterSync.sync(layerFilters, style)
      applyUserLocation()
    }
  }

  // Camera

  override var camera: MapCamera? = null
    set(value) {
      field = value
      applyCamera(animated = placedCamera)
    }

  override var insets: MapInsets = MapInsets(top = 0.0, right = 0.0, bottom = 0.0, left = 0.0)
    set(value) {
      if (value == field) return
      field = value
      applyInsets()
      // The camera centres in the room the insets leave: put it back where the app wants it.
      applyCamera(animated = false, force = true)
    }

  private fun applyCamera(animated: Boolean, force: Boolean = false) {
    val map = map ?: return
    val camera = camera ?: return
    if (!force && placedCamera && camera.isClose(map.cameraPosition)) return
    val position = CameraPosition.Builder()
      .target(LatLng(camera.latitude, camera.longitude))
      .zoom(camera.zoom)
      .bearing(camera.heading ?: map.cameraPosition.bearing)
      .build()
    val update = CameraUpdateFactory.newCameraPosition(position)
    if (animated) map.animateCamera(update) else map.moveCamera(update)
    placedCamera = true
  }

  private fun applyInsets() {
    val map = map ?: return
    map.moveCamera(
      CameraUpdateFactory.paddingTo(
        insets.left * density,
        insets.top * density,
        insets.right * density,
        insets.bottom * density,
      ),
    )
  }

  private fun cameraDidSettle() {
    val camera = map?.cameraPosition?.toMapCamera() ?: return
    val userInitiated = gestureMove
    gestureMove = false
    onCameraChange?.invoke(camera, userInitiated)
  }

  // Gestures and chrome

  override var scrollEnabled: Boolean = true
    set(value) { field = value; applyGestures() }
  override var zoomEnabled: Boolean = true
    set(value) { field = value; applyGestures() }
  override var rotateEnabled: Boolean = true
    set(value) { field = value; applyGestures() }
  override var pitchEnabled: Boolean = false
    set(value) { field = value; applyGestures() }
  override var attributionVisible: Boolean = true
    set(value) { field = value; applyAttribution() }

  private fun applyGestures() {
    val settings = map?.uiSettings ?: return
    settings.isScrollGesturesEnabled = scrollEnabled
    settings.isZoomGesturesEnabled = zoomEnabled
    settings.isRotateGesturesEnabled = rotateEnabled
    settings.isTiltGesturesEnabled = pitchEnabled
  }

  private fun applyAttribution() {
    val settings = map?.uiSettings ?: return
    settings.isAttributionEnabled = attributionVisible
    settings.isLogoEnabled = attributionVisible
  }

  override var onCameraChange: Callback<(camera: MapCamera, userInitiated: Boolean) -> Unit>? = null
  override var onMarkerPress: Callback<(markerId: String) -> Unit>? = null
  override var onPolylinePress: Callback<(polylineId: String) -> Unit>? = null
  override var onPolygonPress: Callback<(polygonId: String) -> Unit>? = null
  override var onMapPress: Callback<(coordinate: MapCoordinate) -> Unit>? = null

  // User location

  override var showsUserLocation: Boolean = false
    set(value) { field = value; applyUserLocation() }

  override var userLocationColor: Double? = null
    set(value) { field = value; applyUserLocation() }

  @SuppressLint("MissingPermission")
  private fun applyUserLocation(forceOn: Boolean = false) {
    val map = map ?: return
    val style = loadedStyle ?: return
    val wanted = (showsUserLocation || forceOn) && LocationPermission.isGranted(mapView.context)
    val component = map.locationComponent
    if (!wanted) {
      if (component.isLocationComponentActivated) component.isLocationComponentEnabled = false
      return
    }
    val options = LocationComponentOptions.builder(mapView.context)
    userLocationColor?.let { options.foregroundTintColor(rgbaToArgb(it)).accuracyColor(rgbaToArgb(it)) }
    component.activateLocationComponent(
      LocationComponentActivationOptions.builder(mapView.context, style)
        .locationComponentOptions(options.build())
        .useDefaultLocationEngine(true)
        .build(),
    )
    component.isLocationComponentEnabled = true
  }

  override fun locateUser(zoom: Double?): Promise<MapLocateResult> {
    val promise = Promise<MapLocateResult>()
    mapView.post {
      LocationPermission.request { granted ->
        if (!granted) return@request promise.resolve(MapLocateResult.DENIED)
        pendingLocate?.promise?.resolve(MapLocateResult.UNAVAILABLE)
        val pending = PendingLocate(promise, zoom)
        pendingLocate = pending
        applyUserLocation(forceOn = true)
        CurrentLocation.fetch(mapView.context) { location ->
          if (pendingLocate !== pending) return@fetch
          pendingLocate = null
          val map = map
          if (location == null || map == null) return@fetch pending.promise.resolve(MapLocateResult.UNAVAILABLE)
          val target = LatLng(location.latitude, location.longitude)
          map.animateCamera(CameraUpdateFactory.newLatLngZoom(target, pending.zoom ?: map.cameraPosition.zoom))
          pending.promise.resolve(MapLocateResult.LOCATED)
        }
      }
    }
    return promise
  }

  companion object : HybridNativeMapViewSpec.Companion {
    override fun constructor(): HybridNativeMapView {
      val context = AndroidHost.context
      MapLibre.getInstance(context)
      val mapView = MapView(context)
      return HybridNativeMapView(ViewState(mapView), mapView)
    }
  }
}
