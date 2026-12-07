internal import NitroModules
internal import NitroUIRenderer
internal import UIKit

/// The Google Maps engine draws on Android only so far. On iOS this is an empty view that keeps
/// the props it is given, so an app that installs the engine still builds; draw iOS maps with
/// another engine (`GOOGLE_MAPS_CAPABILITIES` says so on iOS).
final class HybridNativeGoogleMapView: HybridNativeGoogleMapViewSpec {
  typealias AllowedChildrenType = Never

  let view = UIView(frame: .zero)
  let layoutNode = LayoutNode()
  var parentReference: (any HybridViewSpec)?
  var gestureRecognizers: [any HybridGestureRecognizerSpec] = []

  override init() throws {
    try super.init()
  }

  var markers: [GoogleMapMarker] = []
  var selectedMarkerId: String?
  var images: [MapMarkerImage] = []
  var pointImage = MapMarkerImage(
    name: "", shape: .circle, size: 0, fillColor: 0, borderColor: 0, borderWidth: 0,
    sfSymbol: nil, androidDrawable: nil, glyphColor: 0)
  var clustering: GoogleMapClusterStyle?
  var polylines: [GoogleMapPolyline] = []
  var polygons: [GoogleMapPolygon] = []
  var polygonsPressable = false
  var camera: MapCamera?
  var insets = MapInsets(top: 0, right: 0, bottom: 0, left: 0)
  var mapType: GoogleMapType = .standard
  var mapId: String?
  var mapStyle: String?
  var showsTraffic = false
  var showsBuildings = true
  var scrollEnabled = true
  var zoomEnabled = true
  var rotateEnabled = true
  var pitchEnabled = false
  var showsUserLocation = false
  var onCameraChange: (any Callback<(MapCamera, Bool), Void>)?
  var onMarkerPress: (any Callback<(String), Void>)?
  var onPolylinePress: (any Callback<(String), Void>)?
  var onPolygonPress: (any Callback<(String), Void>)?
  var onMapPress: (any Callback<(MapCoordinate), Void>)?

  func locateUser(zoom: Double?) throws -> any Promise<MapLocateResult> {
    let promise: any Promise<MapLocateResult> = .pending()
    promise.resolve(result: .unavailable)
    return promise
  }
}
