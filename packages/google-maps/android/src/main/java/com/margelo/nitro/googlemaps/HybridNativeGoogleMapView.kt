package com.margelo.nitro.googlemaps

import android.annotation.SuppressLint
import android.view.ViewGroup
import com.google.android.gms.maps.CameraUpdateFactory
import com.google.android.gms.maps.GoogleMap
import com.google.android.gms.maps.GoogleMapOptions
import com.google.android.gms.maps.MapView
import com.google.android.gms.maps.MapsInitializer
import com.google.android.gms.maps.model.CameraPosition
import com.google.android.gms.maps.model.LatLng
import com.google.android.gms.maps.model.MapStyleOptions
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.Promise
import com.margelo.nitro.core.invoke
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

/**
 * Google's MapView (the Maps SDK for Android) as a NitroUI view. The map owns its gestures; this
 * class applies the props and reports camera settles and taps. Props that arrive before the map is
 * ready are kept and applied when it is. Cameras cross the bridge in the shared zoom and are
 * converted here (Google's zoom is one level higher).
 */
class HybridNativeGoogleMapView private constructor(
  override val nativeState: ViewState,
  private val container: MapContainer,
) : HybridNativeGoogleMapViewSpec(), NativeView, ViewOperations by nativeState {
  private val context = container.context
  private val density = container.resources.displayMetrics.density
  private val icons = MarkerIcons(context, density)
  private val bubbles = ClusterBubbles(density)
  private val lineLayer = PolylineLayer(density)
  private val shapeLayer = PolygonLayer(density)
  private var mapView: MapView? = null
  private var mapViewId: String? = null
  private var attached = false
  private var map: GoogleMap? = null
  private var markerLayer: MarkerLayer? = null
  private var placedCamera = false
  private var gestureMove = false
  private var pendingLocate: PendingLocate? = null

  init {
    nativeState.bind(this)
    container.onWindow(
      attached = {
        attached = true
        val view = mapView ?: makeMapView()
        view.onStart()
        view.onResume()
      },
      detached = {
        attached = false
        mapView?.onPause()
        mapView?.onStop()
      },
    )
  }

  private fun makeMapView(): MapView {
    val options = GoogleMapOptions().mapToolbarEnabled(false).zoomControlsEnabled(false)
    mapId?.let(options::mapId)
    val view = MapView(context, options)
    mapView = view
    mapViewId = mapId
    view.onCreate(null)
    container.addView(view, ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
    view.getMapAsync { map -> if (mapView === view) mapReady(map) }
    return view
  }

  /** A new map id needs a new map: the old one goes, a new one takes every prop. */
  private fun remakeMapView() {
    val old = mapView ?: return
    lineLayer.clear()
    shapeLayer.clear()
    markerLayer = null
    map = null
    placedCamera = false
    if (attached) {
      old.onPause()
      old.onStop()
    }
    old.onDestroy()
    container.removeView(old)
    val view = makeMapView()
    if (attached) {
      view.onStart()
      view.onResume()
    }
  }

  private fun mapReady(map: GoogleMap) {
    this.map = map
    map.uiSettings.isMapToolbarEnabled = false
    map.uiSettings.isZoomControlsEnabled = false
    map.uiSettings.isMyLocationButtonEnabled = false
    map.uiSettings.isIndoorLevelPickerEnabled = false
    markerLayer = MarkerLayer(context, map, icons, bubbles, { id -> onMarkerPress?.invoke(id) }, { gestureMove = true })
    map.setOnCameraMoveStartedListener { reason ->
      if (reason == GoogleMap.OnCameraMoveStartedListener.REASON_GESTURE) gestureMove = true
    }
    map.setOnCameraIdleListener {
      markerLayer?.onCameraIdle()
      cameraDidSettle()
    }
    map.setOnMapClickListener { latLng -> onMapPress?.invoke(MapCoordinate(latitude = latLng.latitude, longitude = latLng.longitude)) }
    map.setOnPolylineClickListener { line -> (line.tag as? String)?.let { onPolylinePress?.invoke(it) } }
    map.setOnPolygonClickListener { shape -> (shape.tag as? String)?.let { onPolygonPress?.invoke(it) } }
    applyLook()
    applyGestures()
    applyInsets()
    applyCamera(animated = false)
    icons.sync(images, pointImage)
    markerLayer?.setClustering(clustering)
    markerLayer?.setMarkers(markers)
    markerLayer?.setSelected(selectedMarkerId)
    lineLayer.sync(map, polylines)
    shapeLayer.setPressable(polygonsPressable)
    shapeLayer.sync(map, polygons)
    applyUserLocation()
  }

  // Markers and shapes

  override var markers: Array<GoogleMapMarker> = emptyArray()
    set(value) {
      field = value
      markerLayer?.setMarkers(value)
    }

  override var selectedMarkerId: String? = null
    set(value) {
      field = value
      markerLayer?.setSelected(value)
    }

  override var images: Array<MapMarkerImage> = emptyArray()
    set(value) {
      field = value
      syncImages()
    }

  override var pointImage: MapMarkerImage = MapMarkerImage(
    name = "", shape = MapMarkerShape.CIRCLE, size = 0.0, fillColor = 0.0, borderColor = 0.0, borderWidth = 0.0,
    sfSymbol = null, androidDrawable = null, glyphColor = 0.0,
  )
    set(value) {
      field = value
      syncImages()
    }

  private fun syncImages() {
    if (map == null) return
    if (icons.sync(images, pointImage)) markerLayer?.redrawIcons()
  }

  override var clustering: GoogleMapClusterStyle? = null
    set(value) {
      field = value
      markerLayer?.setClustering(value)
    }

  override var polylines: Array<GoogleMapPolyline> = emptyArray()
    set(value) {
      field = value
      map?.let { lineLayer.sync(it, value) }
    }

  override var polygons: Array<GoogleMapPolygon> = emptyArray()
    set(value) {
      field = value
      map?.let { shapeLayer.sync(it, value) }
    }

  override var polygonsPressable: Boolean = false
    set(value) {
      field = value
      shapeLayer.setPressable(value)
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
    val current = map.cameraPosition
    if (!force && placedCamera && camera.isClose(current)) return
    val position = CameraPosition.Builder()
      .target(LatLng(camera.latitude, camera.longitude))
      .zoom(googleZoom(camera.zoom))
      .bearing(camera.heading?.toFloat() ?: current.bearing)
      .tilt(current.tilt)
      .build()
    val update = CameraUpdateFactory.newCameraPosition(position)
    if (animated) map.animateCamera(update) else map.moveCamera(update)
    placedCamera = true
  }

  private fun applyInsets() {
    map?.setPadding(
      (insets.left * density).toInt(),
      (insets.top * density).toInt(),
      (insets.right * density).toInt(),
      (insets.bottom * density).toInt(),
    )
  }

  private fun cameraDidSettle() {
    val camera = map?.cameraPosition?.toMapCamera() ?: return
    val userInitiated = gestureMove
    gestureMove = false
    onCameraChange?.invoke(camera, userInitiated)
  }

  // The map's look

  override var mapType: GoogleMapType = GoogleMapType.STANDARD
    set(value) { field = value; applyLook() }
  override var mapId: String? = null
    set(value) {
      if (value == field) return
      field = value
      if (mapView != null && mapViewId != value) remakeMapView()
    }
  override var mapStyle: String? = null
    set(value) { field = value; applyLook() }
  override var showsTraffic: Boolean = false
    set(value) { field = value; applyLook() }
  override var showsBuildings: Boolean = true
    set(value) { field = value; applyLook() }

  private fun applyLook() {
    val map = map ?: return
    map.mapType = when (mapType) {
      GoogleMapType.STANDARD -> GoogleMap.MAP_TYPE_NORMAL
      GoogleMapType.SATELLITE -> GoogleMap.MAP_TYPE_SATELLITE
      GoogleMapType.HYBRID -> GoogleMap.MAP_TYPE_HYBRID
      GoogleMapType.TERRAIN -> GoogleMap.MAP_TYPE_TERRAIN
    }
    // An invalid style JSON leaves Google's look (setMapStyle answers false, it doesn't throw).
    runCatching { map.setMapStyle(mapStyle?.let(::MapStyleOptions)) }
    map.isTrafficEnabled = showsTraffic
    map.isBuildingsEnabled = showsBuildings
  }

  // Gestures

  override var scrollEnabled: Boolean = true
    set(value) { field = value; applyGestures() }
  override var zoomEnabled: Boolean = true
    set(value) { field = value; applyGestures() }
  override var rotateEnabled: Boolean = true
    set(value) { field = value; applyGestures() }
  override var pitchEnabled: Boolean = false
    set(value) { field = value; applyGestures() }

  private fun applyGestures() {
    val settings = map?.uiSettings ?: return
    settings.isScrollGesturesEnabled = scrollEnabled
    settings.isZoomGesturesEnabled = zoomEnabled
    settings.isRotateGesturesEnabled = rotateEnabled
    settings.isTiltGesturesEnabled = pitchEnabled
  }

  override var onCameraChange: Callback<(camera: MapCamera, userInitiated: Boolean) -> Unit>? = null
  override var onMarkerPress: Callback<(markerId: String) -> Unit>? = null
  override var onPolylinePress: Callback<(polylineId: String) -> Unit>? = null
  override var onPolygonPress: Callback<(polygonId: String) -> Unit>? = null
  override var onMapPress: Callback<(coordinate: MapCoordinate) -> Unit>? = null

  // User location

  override var showsUserLocation: Boolean = false
    set(value) { field = value; applyUserLocation() }

  @SuppressLint("MissingPermission") // Only turned on once the permission is granted.
  private fun applyUserLocation(forceOn: Boolean = false) {
    val map = map ?: return
    map.isMyLocationEnabled = (showsUserLocation || forceOn) && LocationPermission.isGranted(context)
  }

  override fun locateUser(zoom: Double?): Promise<MapLocateResult> {
    val promise = Promise<MapLocateResult>()
    container.post {
      LocationPermission.request { granted ->
        if (!granted) return@request promise.resolve(MapLocateResult.DENIED)
        pendingLocate?.promise?.resolve(MapLocateResult.UNAVAILABLE)
        val pending = PendingLocate(promise, zoom)
        pendingLocate = pending
        applyUserLocation(forceOn = true)
        CurrentLocation.fetch(context) { location ->
          if (pendingLocate !== pending) return@fetch
          pendingLocate = null
          val map = map
          if (location == null || map == null) return@fetch pending.promise.resolve(MapLocateResult.UNAVAILABLE)
          val target = LatLng(location.latitude, location.longitude)
          val targetZoom = pending.zoom?.let(::googleZoom) ?: map.cameraPosition.zoom
          map.animateCamera(CameraUpdateFactory.newLatLngZoom(target, targetZoom))
          pending.promise.resolve(MapLocateResult.LOCATED)
        }
      }
    }
    return promise
  }

  companion object : HybridNativeGoogleMapViewSpec.Companion {
    override fun constructor(): HybridNativeGoogleMapView {
      val context = AndroidHost.context
      MapsInitializer.initialize(context, MapsInitializer.Renderer.LATEST, null)
      val container = MapContainer(context)
      return HybridNativeGoogleMapView(ViewState(container), container)
    }
  }
}
