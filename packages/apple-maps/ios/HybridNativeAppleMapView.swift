internal import CoreLocation
internal import MapKit
internal import NitroModules
internal import NitroUIRenderer
internal import UIKit

/// MapKit's MKMapView as a NitroUI view. The map owns its gestures; this class applies the props
/// and reports camera settles and taps. Delegate calls arrive through MapDelegateProxy, taps
/// through MapTapHandler; markers live in MarkerSync, lines in PolylineSync, shapes in PolygonSync.
final class HybridNativeAppleMapView: HybridNativeAppleMapViewSpec {
  typealias AllowedChildrenType = Never

  let view = LaidOutMapView(frame: .zero)
  let layoutNode = LayoutNode()
  var parentReference: (any HybridViewSpec)?
  var gestureRecognizers: [any HybridGestureRecognizerSpec] = []

  private lazy var delegateProxy = MapDelegateProxy(owner: self)
  private lazy var tapHandler = MapTapHandler(owner: self)
  private let authorizer = LocationAuthorizer()
  let markerSync = MarkerSync()
  let polylineSync = PolylineSync()
  let polygonSync = PolygonSync()
  private var placedCamera = false
  private var pendingLocate: PendingLocate?

  override init() throws {
    try super.init()
    view.delegate = delegateProxy
    view.isPitchEnabled = false
    view.showsCompass = true
    view.pointOfInterestFilter = .includingAll
    view.register(MarkerAnnotationView.self, forAnnotationViewWithReuseIdentifier: MarkerAnnotationView.reuseIdentifier)
    view.register(ClusterAnnotationView.self, forAnnotationViewWithReuseIdentifier: ClusterAnnotationView.reuseIdentifier)
    view.onLayout = { [weak self] in self?.didLayout() }
    markerSync.currentZoom = { [weak self] in
      guard let self, self.view.bounds.width > 0 else { return 0 }
      return self.view.currentCamera(insets: self.edgeInsets).zoom
    }
    tapHandler.attach(to: view)
  }

  // MARK: Markers and lines

  var markers: [AppleMapMarker] = [] {
    didSet { markerSync.update(markers: markers, on: view) }
  }

  var selectedMarkerId: String? {
    didSet { if selectedMarkerId != oldValue { markerSync.select(selectedMarkerId, on: view) } }
  }

  var images: [MapMarkerImage] = [] {
    didSet { markerSync.update(images: images, on: view) }
  }

  var pointImage = MapMarkerImage(name: "", shape: .circle, size: 0, fillColor: 0, borderColor: 0, borderWidth: 0, sfSymbol: nil, glyphColor: 0) {
    didSet { markerSync.update(pointImage: pointImage, on: view) }
  }

  var clustering: AppleMapClusterStyle? {
    didSet { markerSync.update(clustering: clustering, on: view) }
  }

  var polylines: [AppleMapPolyline] = [] {
    didSet { polylineSync.update(polylines, on: view) }
  }

  var polygons: [AppleMapPolygon] = [] {
    didSet { polygonSync.update(polygons, on: view) }
  }

  // MARK: Camera

  var camera: MapCamera? {
    didSet { applyCamera() }
  }

  var insets = MapInsets(top: 0, right: 0, bottom: 0, left: 0) {
    didSet {
      let edges = UIEdgeInsets(top: insets.top, left: insets.left, bottom: insets.bottom, right: insets.right)
      guard edges != view.layoutMargins else { return }
      // Moves the compass and the legal label into the room the app leaves.
      view.layoutMargins = edges
      // The camera centres in that room: put it back where the app wants it.
      if placedCamera, let camera { view.move(to: camera, insets: edges, animated: false) }
    }
  }

  private var edgeInsets: UIEdgeInsets {
    UIEdgeInsets(top: insets.top, left: insets.left, bottom: insets.bottom, right: insets.right)
  }

  private func applyCamera() {
    // A camera needs the view's size; the first layout places it.
    guard let camera, view.bounds.width > 0, view.bounds.height > 0 else { return }
    if placedCamera && camera.isClose(to: view.currentCamera(insets: edgeInsets)) { return }
    view.move(to: camera, insets: edgeInsets, animated: placedCamera)
    placedCamera = true
  }

  private func didLayout() {
    if !placedCamera { applyCamera() }
    markerSync.cameraDidMove(on: view)
  }

  /// A tap on a bubble: centre it at the zoom where it splits (MapLibre's rule).
  func zoomIn(to cluster: ClusterAnnotation) {
    let current = view.currentCamera(insets: edgeInsets)
    let target = markerSync.expansionZoom(of: cluster) ?? current.zoom + 2
    let camera = MapCamera(latitude: cluster.coordinate.latitude, longitude: cluster.coordinate.longitude, zoom: max(target, current.zoom), heading: current.heading)
    view.move(to: camera, insets: edgeInsets, animated: true)
  }

  func cameraDidSettle(userInitiated: Bool) {
    guard placedCamera || camera == nil else { return }
    onCameraChange?.callAndForget((view.currentCamera(insets: edgeInsets), userInitiated))
  }

  // MARK: The map

  var mapType: AppleMapType = .standard {
    didSet {
      switch mapType {
      case .standard: view.mapType = .standard
      case .mutedstandard: view.mapType = .mutedStandard
      case .satellite: view.mapType = .satellite
      case .hybrid: view.mapType = .hybrid
      }
    }
  }

  var colorScheme: AppleMapColorScheme = .system {
    didSet {
      switch colorScheme {
      case .system: view.overrideUserInterfaceStyle = .unspecified
      case .light: view.overrideUserInterfaceStyle = .light
      case .dark: view.overrideUserInterfaceStyle = .dark
      }
    }
  }

  var showsPointsOfInterest = true {
    didSet { view.pointOfInterestFilter = showsPointsOfInterest ? .includingAll : .excludingAll }
  }

  var showsTraffic = false { didSet { view.showsTraffic = showsTraffic } }

  // MARK: Gestures

  var scrollEnabled = true { didSet { view.isScrollEnabled = scrollEnabled } }
  var zoomEnabled = true { didSet { view.isZoomEnabled = zoomEnabled } }
  var rotateEnabled = true { didSet { view.isRotateEnabled = rotateEnabled } }
  var pitchEnabled = false { didSet { view.isPitchEnabled = pitchEnabled } }

  var onCameraChange: (any Callback<(MapCamera, Bool), Void>)?
  var onMarkerPress: (any Callback<(String), Void>)?
  var onPolylinePress: (any Callback<(String), Void>)?
  var onPolygonPress: (any Callback<(String), Void>)?
  var onMapPress: (any Callback<(MapCoordinate), Void>)?

  // MARK: User location

  var showsUserLocation = false {
    didSet { view.showsUserLocation = showsUserLocation && authorizer.isAuthorized }
  }

  var userLocationColor: Double? {
    didSet { view.tintColor = userLocationColor.flatMap { UInt32(exactly: $0) }.map { UIColor(rgba: $0) } }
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
      self.pendingLocate = PendingLocate(promise: promise, zoom: zoom)
      self.view.showsUserLocation = true
      if let location = self.view.userLocation.location {
        self.userLocationDidUpdate(location)
      }
    }
    return promise
  }

  func userLocationDidUpdate(_ location: CLLocation) {
    guard let pending = pendingLocate else { return }
    pendingLocate = nil
    let current = view.currentCamera(insets: edgeInsets)
    let target = MapCamera(
      latitude: location.coordinate.latitude,
      longitude: location.coordinate.longitude,
      zoom: pending.zoom ?? current.zoom,
      heading: current.heading
    )
    view.move(to: target, insets: edgeInsets, animated: true)
    placedCamera = true
    pending.promise.resolve(result: .located)
  }

  func userLocationDidFail() {
    guard let pending = pendingLocate else { return }
    pendingLocate = nil
    pending.promise.resolve(result: .unavailable)
  }

  // MARK: Taps

  func didTap(markerId: String) {
    onMarkerPress?.callAndForget(markerId)
  }

  func didTap(polylineId: String) {
    onPolylinePress?.callAndForget(polylineId)
  }

  func didTap(polygonId: String) {
    onPolygonPress?.callAndForget(polygonId)
  }

  func didTap(coordinate: CLLocationCoordinate2D) {
    onMapPress?.callAndForget(MapCoordinate(latitude: coordinate.latitude, longitude: coordinate.longitude))
  }

  /// Whether a tap there should report a line: only when the app listens for one.
  var reportsPolylinePresses: Bool { onPolylinePress != nil }
  /// Whether a tap there should report a polygon: only when the app listens for one.
  var reportsPolygonPresses: Bool { onPolygonPress != nil }
}
