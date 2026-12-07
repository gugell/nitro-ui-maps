internal import CoreLocation
internal import GoogleMaps
internal import NitroModules
internal import NitroUIRenderer
internal import UIKit

/// Google's GMSMapView (the Maps SDK for iOS) as a NitroUI view, the iOS twin of the Android
/// engine. The map owns its gestures; this class applies the props and reports camera settles and
/// taps. Markers live in MarkerSync, lines in PolylineSync, shapes in PolygonSync. Cameras cross the
/// bridge in the shared zoom and are converted here (Google's zoom is one level higher). A new map
/// id needs a new map, so the map sits in a container that can swap it.
final class HybridNativeGoogleMapView: HybridNativeGoogleMapViewSpec {
  typealias AllowedChildrenType = Never

  let view = MapContainer(frame: .zero)
  let layoutNode = LayoutNode()
  var parentReference: (any HybridViewSpec)?
  var gestureRecognizers: [any HybridGestureRecognizerSpec] = []

  private var map: GMSMapView!
  private lazy var delegateProxy = MapDelegateProxy(owner: self)
  private let authorizer = LocationAuthorizer()
  private let currentLocation = CurrentLocation()
  private let markerSync = MarkerSync()
  private let polylineSync = PolylineSync()
  private let polygonSync = PolygonSync()
  private var placedCamera = false
  private var gestureMove = false
  private var pendingLocate: PendingLocate?

  override init() throws {
    try super.init()
    GoogleMapsKey.provideOnce()
    view.onLayout = { [weak self] in self?.didLayout() }
    makeMap()
  }

  private func makeMap() {
    let options = GMSMapViewOptions()
    if let mapId { options.mapID = GMSMapID(identifier: mapId) }
    let map = GMSMapView(options: options)
    map.delegate = delegateProxy
    map.settings.compassButton = true
    map.settings.myLocationButton = false
    map.settings.indoorPicker = false
    map.settings.consumesGesturesInView = true
    self.map = map
    view.map = map
    placedCamera = false
    applyLook()
    applyGestures()
    applyInsets()
    applyUserLocation()
    markerSync.attach(to: map)
    polylineSync.attach(to: map)
    polygonSync.attach(to: map)
    applyCamera(animated: false)
  }

  // MARK: Markers and shapes

  var markers: [GoogleMapMarker] = [] {
    didSet { markerSync.update(markers: markers) }
  }

  var selectedMarkerId: String? {
    didSet { markerSync.select(selectedMarkerId) }
  }

  var images: [MapMarkerImage] = [] {
    didSet { markerSync.update(images: images) }
  }

  var pointImage = MapMarkerImage(
    name: "", shape: .circle, size: 0, fillColor: 0, borderColor: 0, borderWidth: 0,
    sfSymbol: nil, androidDrawable: nil, glyphColor: 0)
  {
    didSet { markerSync.update(pointImage: pointImage) }
  }

  var clustering: GoogleMapClusterStyle? {
    didSet { markerSync.update(clustering: clustering) }
  }

  var polylines: [GoogleMapPolyline] = [] {
    didSet { polylineSync.update(polylines, on: map) }
  }

  var polygons: [GoogleMapPolygon] = [] {
    didSet { polygonSync.update(polygons, on: map) }
  }

  var polygonsPressable = false {
    didSet { polygonSync.setPressable(polygonsPressable) }
  }

  // MARK: Camera

  var camera: MapCamera? {
    didSet { applyCamera(animated: placedCamera) }
  }

  var insets = MapInsets(top: 0, right: 0, bottom: 0, left: 0) {
    didSet {
      guard insets.top != oldValue.top || insets.right != oldValue.right || insets.bottom != oldValue.bottom || insets.left != oldValue.left else { return }
      applyInsets()
      // The camera centres in the room the insets leave: put it back where the app wants it.
      applyCamera(animated: false, force: true)
    }
  }

  private func applyInsets() {
    map.padding = UIEdgeInsets(top: insets.top, left: insets.left, bottom: insets.bottom, right: insets.right)
  }

  private func applyCamera(animated: Bool, force: Bool = false) {
    // A camera needs the view's size; the first layout places it.
    guard let camera, view.bounds.width > 0, view.bounds.height > 0 else { return }
    let current = map.camera
    if !force && placedCamera && camera.isClose(to: current) { return }
    let position = GMSCameraPosition(
      target: CLLocationCoordinate2D(latitude: camera.latitude, longitude: camera.longitude),
      zoom: googleZoom(camera.zoom),
      bearing: camera.heading ?? current.bearing,
      viewingAngle: current.viewingAngle
    )
    if animated { map.animate(to: position) } else { map.camera = position }
    placedCamera = true
  }

  private func didLayout() {
    if !placedCamera { applyCamera(animated: false) }
  }

  func cameraDidMove() {
    markerSync.cameraDidMove()
  }

  func cameraWillMove(gesture: Bool) {
    if gesture { gestureMove = true }
  }

  func cameraDidSettle() {
    markerSync.cameraDidMove()
    guard placedCamera || camera == nil else { return }
    let userInitiated = gestureMove
    gestureMove = false
    onCameraChange?.callAndForget((map.camera.mapCamera, userInitiated))
  }

  /// A tap on a bubble: centre it at the zoom where it splits (MapLibre's rule).
  func zoomIn(to bubble: ClusterBubble) {
    let current = map.camera
    let target = markerSync.expansionZoom(of: bubble) ?? sharedZoom(current.zoom) + 2
    gestureMove = true
    map.animate(to: GMSCameraPosition(
      target: bubble.coordinate,
      zoom: googleZoom(max(target, sharedZoom(current.zoom))),
      bearing: current.bearing,
      viewingAngle: current.viewingAngle
    ))
  }

  // MARK: The map's look

  var mapType: GoogleMapType = .standard { didSet { applyLook() } }
  var mapId: String? {
    didSet { if mapId != oldValue { makeMap() } }
  }
  var mapStyle: String? { didSet { applyLook() } }
  var showsTraffic = false { didSet { applyLook() } }
  var showsBuildings = true { didSet { applyLook() } }

  private func applyLook() {
    switch mapType {
    case .standard: map.mapType = .normal
    case .satellite: map.mapType = .satellite
    case .hybrid: map.mapType = .hybrid
    case .terrain: map.mapType = .terrain
    }
    // An invalid style JSON leaves Google's look.
    map.mapStyle = mapStyle.flatMap { try? GMSMapStyle(jsonString: $0) }
    map.isTrafficEnabled = showsTraffic
    map.isBuildingsEnabled = showsBuildings
  }

  // MARK: Gestures

  var scrollEnabled = true { didSet { applyGestures() } }
  var zoomEnabled = true { didSet { applyGestures() } }
  var rotateEnabled = true { didSet { applyGestures() } }
  var pitchEnabled = false { didSet { applyGestures() } }

  private func applyGestures() {
    map.settings.scrollGestures = scrollEnabled
    map.settings.zoomGestures = zoomEnabled
    map.settings.rotateGestures = rotateEnabled
    map.settings.tiltGestures = pitchEnabled
  }

  var onCameraChange: (any Callback<(MapCamera, Bool), Void>)?
  var onMarkerPress: (any Callback<(String), Void>)?
  var onPolylinePress: (any Callback<(String), Void>)?
  var onPolygonPress: (any Callback<(String), Void>)?
  var onMapPress: (any Callback<(MapCoordinate), Void>)?

  // MARK: Taps

  func didTap(marker target: MarkerTarget) {
    switch target {
    case .marker(let id): onMarkerPress?.callAndForget(id)
    case .cluster(let bubble): zoomIn(to: bubble)
    }
  }

  func didTap(overlay target: OverlayTarget) {
    switch target {
    case .polyline(let id): onPolylinePress?.callAndForget(id)
    case .polygon(let id): onPolygonPress?.callAndForget(id)
    }
  }

  func didTap(coordinate: CLLocationCoordinate2D) {
    if let id = polygonSync.polygon(at: coordinate) {
      onPolygonPress?.callAndForget(id)
      return
    }
    onMapPress?.callAndForget(MapCoordinate(latitude: coordinate.latitude, longitude: coordinate.longitude))
  }

  // MARK: User location

  var showsUserLocation = false { didSet { applyUserLocation() } }

  private func applyUserLocation(forceOn: Bool = false) {
    map.isMyLocationEnabled = (showsUserLocation || forceOn) && authorizer.isAuthorized
  }

  func locateUser(zoom: Double?) throws -> any Promise<MapLocateResult> {
    let promise: any Promise<MapLocateResult> = .pending()
    authorizer.requestWhenInUse { [weak self] authorized in
      guard let self else {
        promise.resolve(result: .unavailable)
        return
      }
      guard authorized else {
        promise.resolve(result: .denied)
        return
      }
      self.pendingLocate?.promise.resolve(result: .unavailable)
      let pending = PendingLocate(promise: promise, zoom: zoom)
      self.pendingLocate = pending
      self.applyUserLocation(forceOn: true)
      self.currentLocation.fetch { [weak self] location in
        guard let self, let current = self.pendingLocate, current.id == pending.id else { return }
        self.pendingLocate = nil
        guard let location else {
          pending.promise.resolve(result: .unavailable)
          return
        }
        let camera = self.map.camera
        self.map.animate(to: GMSCameraPosition(
          target: location.coordinate,
          zoom: pending.zoom.map(googleZoom) ?? camera.zoom,
          bearing: camera.bearing,
          viewingAngle: camera.viewingAngle
        ))
        self.placedCamera = true
        pending.promise.resolve(result: .located)
      }
    }
    return promise
  }
}

/// The map's delegate, kept apart so GMSMapView doesn't retain the hybrid view.
final class MapDelegateProxy: NSObject, GMSMapViewDelegate {
  private weak var owner: HybridNativeGoogleMapView?

  init(owner: HybridNativeGoogleMapView) {
    self.owner = owner
  }

  func mapView(_ mapView: GMSMapView, willMove gesture: Bool) {
    owner?.cameraWillMove(gesture: gesture)
  }

  func mapView(_ mapView: GMSMapView, didChange position: GMSCameraPosition) {
    owner?.cameraDidMove()
  }

  func mapView(_ mapView: GMSMapView, idleAt position: GMSCameraPosition) {
    owner?.cameraDidSettle()
  }

  func mapView(_ mapView: GMSMapView, didTap marker: GMSMarker) -> Bool {
    if let target = marker.userData as? MarkerTarget { owner?.didTap(marker: target) }
    // Handled: no info window, no camera move of Google's own.
    return true
  }

  func mapView(_ mapView: GMSMapView, didTap overlay: GMSOverlay) {
    if let target = overlay.userData as? OverlayTarget { owner?.didTap(overlay: target) }
  }

  func mapView(_ mapView: GMSMapView, didTapAt coordinate: CLLocationCoordinate2D) {
    owner?.didTap(coordinate: coordinate)
  }
}
