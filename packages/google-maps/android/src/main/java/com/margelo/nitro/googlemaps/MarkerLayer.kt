package com.margelo.nitro.googlemaps

import android.content.Context
import com.google.android.gms.maps.CameraUpdateFactory
import com.google.android.gms.maps.GoogleMap
import com.google.android.gms.maps.model.LatLng
import com.google.android.gms.maps.model.LatLngBounds
import com.google.android.gms.maps.model.Marker
import com.google.android.gms.maps.model.MarkerOptions
import com.google.maps.android.clustering.Cluster
import com.google.maps.android.clustering.ClusterItem
import com.google.maps.android.clustering.ClusterManager
import com.google.maps.android.clustering.view.DefaultClusterRenderer
import kotlin.math.floor

/** A marker as the cluster manager holds it: replaced, not mutated, when the marker changes. */
internal class MarkerItem(val marker: GoogleMapMarker) : ClusterItem {
  private val position = LatLng(marker.latitude, marker.longitude)
  override fun getPosition(): LatLng = position
  override fun getTitle(): String? = null
  override fun getSnippet(): String? = null
  override fun getZIndex(): Float = 0f
}

/**
 * Every marker, through android-maps-utils' cluster manager (with clustering off, each marker is
 * its own cluster). The selected marker stays in the manager, so a cluster around it still counts
 * it, while a copy of it is drawn above everything in its selected icon; its own marker hides.
 */
internal class MarkerLayer(
  context: Context,
  private val map: GoogleMap,
  private val icons: MarkerIcons,
  private val bubbles: ClusterBubbles,
  private val onMarker: (String) -> Unit,
  private val onClusterZoom: () -> Unit,
) {
  private val manager = ClusterManager<MarkerItem>(context, map)
  private val renderer = Renderer(context)
  private val selectedMarkers = manager.markerManager.newCollection()
  private var clustering: MarkerClustering<MarkerItem> = MarkerClustering.of(null)
  private val items = LinkedHashMap<String, MarkerItem>()
  private var selectedId: String? = null
  private var selectedOverlay: Marker? = null

  init {
    renderer.minClusterSize = 2
    manager.renderer = renderer
    manager.algorithm = clustering
    manager.setOnClusterItemClickListener { item -> onMarker(item.marker.id); true }
    manager.setOnClusterClickListener { cluster -> zoomToSplit(cluster); true }
    selectedMarkers.setOnMarkerClickListener { _ -> selectedId?.let(onMarker); true }
    map.setOnMarkerClickListener(manager.markerManager)
  }

  /** The map's camera settled: re-cluster for the new zoom. */
  fun onCameraIdle() = manager.onCameraIdle()

  fun setMarkers(markers: Array<GoogleMapMarker>) {
    val next = LinkedHashMap<String, GoogleMapMarker>()
    for (marker in markers) if (!next.containsKey(marker.id)) next[marker.id] = marker
    val removed = items.filter { (id, item) -> next[id] != item.marker }
    if (removed.isNotEmpty()) {
      manager.removeItems(removed.values)
      removed.keys.forEach(items::remove)
    }
    val added = next.filter { (id, _) -> !items.containsKey(id) }.mapValues { (_, marker) -> MarkerItem(marker) }
    if (added.isNotEmpty()) {
      manager.addItems(added.values)
      items.putAll(added)
    }
    if (removed.isNotEmpty() || added.isNotEmpty()) manager.cluster()
    drawSelected()
  }

  fun setSelected(id: String?) {
    if (id == selectedId) return
    val previous = selectedId
    selectedId = id
    previous?.let { items[it] }?.let { renderer.getMarker(it)?.isVisible = true }
    id?.let { items[it] }?.let { renderer.getMarker(it)?.isVisible = false }
    drawSelected()
  }

  fun setClustering(style: GoogleMapClusterStyle?) {
    bubbles.setStyle(style)
    val next = MarkerClustering.of<MarkerItem>(style)
    if (next.lastClusteringZoom == clustering.lastClusteringZoom &&
      next.maxDistanceBetweenClusteredItems == clustering.maxDistanceBetweenClusteredItems
    ) {
      redrawIcons()
      return
    }
    clustering = next
    manager.algorithm = next
    manager.cluster()
  }

  /** The images changed: put the new bitmaps on the markers already drawn. */
  fun redrawIcons() {
    for (item in items.values) renderer.getMarker(item)?.setIcon(icons.descriptor(item.marker.icon))
    for (marker in manager.clusterMarkerCollection.markers) {
      val cluster = renderer.getCluster(marker) ?: continue
      bubbles.descriptor(cluster.size)?.let(marker::setIcon)
    }
    drawSelected()
  }

  private fun drawSelected() {
    val item = selectedId?.let { items[it] }
    if (item == null) {
      selectedOverlay?.let { selectedMarkers.remove(it) }
      selectedOverlay = null
      return
    }
    val icon = icons.descriptor(item.marker.selectedIcon ?: item.marker.icon)
    val overlay = selectedOverlay
    if (overlay == null) {
      selectedOverlay = selectedMarkers.addMarker(
        MarkerOptions().position(item.position).icon(icon).anchor(0.5f, 0.5f).zIndex(SELECTED_Z),
      )
    } else {
      overlay.position = item.position
      overlay.setIcon(icon)
    }
  }

  /**
   * Zooms to where the tapped cluster splits: the first whole zoom at which its markers don't all
   * merge, at most the first zoom that clusters nothing (so a pile of markers at one spot stops
   * there instead of diving to street level). Centred on the cluster's markers.
   */
  private fun zoomToSplit(cluster: Cluster<MarkerItem>) {
    val sample = cluster.items.firstOrNull() ?: return
    val stop = floor(clustering.lastClusteringZoom) + 1f
    var zoom = floor(map.cameraPosition.zoom) + 1f
    while (zoom < stop) {
      val around = clustering.getClusters(zoom).firstOrNull { sample in it.items }
      if (around == null || around.size < cluster.size) break
      zoom += 1f
    }
    val bounds = LatLngBounds.builder().apply { cluster.items.forEach { include(it.position) } }.build()
    onClusterZoom()
    map.animateCamera(CameraUpdateFactory.newLatLngZoom(bounds.center, zoom.coerceAtMost(stop)))
  }

  private inner class Renderer(context: Context) : DefaultClusterRenderer<MarkerItem>(context, map, manager) {
    override fun onBeforeClusterItemRendered(item: MarkerItem, options: MarkerOptions) {
      options.icon(icons.descriptor(item.marker.icon)).anchor(0.5f, 0.5f).visible(item.marker.id != selectedId)
    }

    override fun onClusterItemUpdated(item: MarkerItem, marker: Marker) {
      marker.setIcon(icons.descriptor(item.marker.icon))
      marker.isVisible = item.marker.id != selectedId
    }

    override fun onClusterItemRendered(item: MarkerItem, marker: Marker) {
      // The renderer shows markers as it animates them in: keep the selected one's copy alone.
      marker.isVisible = item.marker.id != selectedId
    }

    override fun onBeforeClusterRendered(cluster: Cluster<MarkerItem>, options: MarkerOptions) {
      options.anchor(0.5f, 0.5f)
      bubbles.descriptor(cluster.size)?.let(options::icon)
    }

    override fun onClusterUpdated(cluster: Cluster<MarkerItem>, marker: Marker) {
      bubbles.descriptor(cluster.size)?.let(marker::setIcon)
    }
  }

  private companion object {
    const val SELECTED_Z = 1000f
  }
}
