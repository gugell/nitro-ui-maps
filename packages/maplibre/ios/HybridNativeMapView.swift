internal import CoreLocation
internal import MapLibre
internal import NitroModules
internal import NitroUIRenderer
internal import UIKit

/// MapLibre Native's MLNMapView as a NitroUI view. The map owns its gestures; this class applies
/// the props and reports camera settles and taps. Style events arrive through MapViewDelegateProxy,
/// taps through MapTapHandler.
final class HybridNativeMapView: HybridNativeMapViewSpec {
  typealias AllowedChildrenType = Never

  let view = MLNMapView(frame: .zero)
  let layoutNode = LayoutNode()
  var parentReference: (any HybridViewSpec)?
  var gestureRecognizers: [any HybridGestureRecognizerSpec] = []

  private lazy var delegateProxy = MapViewDelegateProxy(owner: self)
  private lazy var tapHandler = MapTapHandler(owner: self)
  private let authorizer = LocationAuthorizer()
  private let styleFile = MapStyleFile()
  private let imageSync = MarkerImageSync()
  private let sourceSync = ShapeSourceSync()
  private let filterSync = LayerFilterSync()
  private var loadedStyle: MLNStyle?
  private var placedCamera = false
  private var pendingLocate: PendingLocate?

  override init() throws {
    try super.init()
    view.delegate = delegateProxy
    // The app says where its overlays are (insets); the safe area isn't added on top.
    view.automaticallyAdjustsContentInset = false
    view.isPitchEnabled = false
    view.compassView.compassVisibility = .adaptive
    tapHandler.attach(to: view)
  }

  // MARK: Style and data

  var styleJSON: String = "" {
    didSet {
      guard styleJSON != oldValue, !styleJSON.isEmpty else { return }
      loadedStyle = nil
      view.styleURL = styleFile.write(styleJSON)
    }
  }

  var sources: [MapSourceData] = [] {
    didSet { sourceSync.update(sources, style: loadedStyle) }
  }

  var images: [MapMarkerImage] = [] {
    didSet { if let style = loadedStyle { imageSync.sync(images, into: style) } }
  }

  var layerFilters: [MapLayerFilter] = [] {
    didSet { if let style = loadedStyle { filterSync.sync(layerFilters, into: style) } }
  }

  var pressableLayerIds: [String] = []

  func styleDidLoad(_ style: MLNStyle) {
    loadedStyle = style
    imageSync.reset()
    filterSync.reset()
    imageSync.sync(images, into: style)
    sourceSync.styleDidLoad(style)
    filterSync.sync(layerFilters, into: style)
  }

  // MARK: Camera

  var camera: MapCamera? {
    didSet {
      guard let camera else { return }
      if placedCamera && camera.isClose(to: view.currentCamera) { return }
      view.setCenter(
        CLLocationCoordinate2D(latitude: camera.latitude, longitude: camera.longitude),
        zoomLevel: camera.zoom,
        direction: camera.heading ?? view.direction,
        animated: placedCamera
      )
      placedCamera = true
    }
  }

  var insets = MapInsets(top: 0, right: 0, bottom: 0, left: 0) {
    didSet {
      let edges = UIEdgeInsets(top: insets.top, left: insets.left, bottom: insets.bottom, right: insets.right)
      guard edges != view.contentInset else { return }
      view.setContentInset(edges, animated: false, completionHandler: nil)
      // The camera centres in the room the insets leave: put it back where the app wants it.
      if let camera {
        view.setCenter(CLLocationCoordinate2D(latitude: camera.latitude, longitude: camera.longitude), zoomLevel: camera.zoom, animated: false)
      }
    }
  }

  func cameraDidSettle(userInitiated: Bool) {
    onCameraChange?.callAndForget((view.currentCamera, userInitiated))
  }

  // MARK: Gestures and chrome

  var scrollEnabled = true { didSet { view.isScrollEnabled = scrollEnabled } }
  var zoomEnabled = true { didSet { view.isZoomEnabled = zoomEnabled } }
  var rotateEnabled = true { didSet { view.isRotateEnabled = rotateEnabled } }
  var pitchEnabled = false {
    didSet { view.isPitchEnabled = pitchEnabled }
  }

  var attributionVisible = true {
    didSet {
      view.attributionButton.isHidden = !attributionVisible
      view.logoView.isHidden = !attributionVisible
    }
  }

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
      if let location = self.view.userLocation?.location {
        self.userLocationDidUpdate(location)
      }
    }
    return promise
  }

  func userLocationDidUpdate(_ location: CLLocation) {
    guard let pending = pendingLocate else { return }
    pendingLocate = nil
    view.setCenter(location.coordinate, zoomLevel: pending.zoom ?? view.zoomLevel, animated: true)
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
}
