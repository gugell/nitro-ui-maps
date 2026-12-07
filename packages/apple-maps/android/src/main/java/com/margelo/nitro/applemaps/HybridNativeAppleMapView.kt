package com.margelo.nitro.applemaps

import android.widget.FrameLayout
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.Promise
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

/**
 * Apple Maps exists on iOS only. On Android this is an empty view that keeps the props it is
 * given, so an app that installs the engine still builds; draw Android's maps with another engine.
 */
class HybridNativeAppleMapView private constructor(
  override val nativeState: ViewState,
) : HybridNativeAppleMapViewSpec(), NativeView, ViewOperations by nativeState {
  init {
    nativeState.bind(this)
  }

  override var markers: Array<AppleMapMarker> = emptyArray()
  override var selectedMarkerId: String? = null
  override var images: Array<MapMarkerImage> = emptyArray()
  override var pointImage: MapMarkerImage =
    MapMarkerImage(name = "", shape = MapMarkerShape.CIRCLE, size = 0.0, fillColor = 0.0, borderColor = 0.0, borderWidth = 0.0, sfSymbol = null, glyphColor = 0.0)
  override var clustering: AppleMapClusterStyle? = null
  override var polylines: Array<AppleMapPolyline> = emptyArray()
  override var polygons: Array<AppleMapPolygon> = emptyArray()
  override var camera: MapCamera? = null
  override var insets: MapInsets = MapInsets(top = 0.0, right = 0.0, bottom = 0.0, left = 0.0)
  override var mapType: AppleMapType = AppleMapType.STANDARD
  override var colorScheme: AppleMapColorScheme = AppleMapColorScheme.SYSTEM
  override var showsPointsOfInterest: Boolean = true
  override var showsTraffic: Boolean = false
  override var scrollEnabled: Boolean = true
  override var zoomEnabled: Boolean = true
  override var rotateEnabled: Boolean = true
  override var pitchEnabled: Boolean = false
  override var showsUserLocation: Boolean = false
  override var userLocationColor: Double? = null
  override var onCameraChange: Callback<(camera: MapCamera, userInitiated: Boolean) -> Unit>? = null
  override var onMarkerPress: Callback<(markerId: String) -> Unit>? = null
  override var onPolylinePress: Callback<(polylineId: String) -> Unit>? = null
  override var onPolygonPress: Callback<(polygonId: String) -> Unit>? = null
  override var onMapPress: Callback<(coordinate: MapCoordinate) -> Unit>? = null

  override fun locateUser(zoom: Double?): Promise<MapLocateResult> =
    Promise<MapLocateResult>().also { it.resolve(MapLocateResult.UNAVAILABLE) }

  companion object : HybridNativeAppleMapViewSpec.Companion {
    override fun constructor(): HybridNativeAppleMapView = HybridNativeAppleMapView(ViewState(FrameLayout(AndroidHost.context)))
  }
}
