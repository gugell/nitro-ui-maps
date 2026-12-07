package com.margelo.nitro.googlemaps

import com.google.android.gms.maps.model.LatLng
import com.google.maps.android.clustering.Cluster
import com.google.maps.android.clustering.ClusterItem
import com.google.maps.android.clustering.algo.AbstractAlgorithm
import com.google.maps.android.clustering.algo.StaticCluster
import kotlin.math.floor
import kotlin.math.roundToInt

/**
 * Which markers merge at a Google zoom, the way MapLibre merges them: a [ClusterIndex] over the
 * markers in the app's order (the merge depends on it), within `radius` points up to the style's
 * `maxZoom`, every marker alone above it or with clustering off. The cluster manager asks with
 * Google zooms; the index counts shared ones (one lower). A new style is a new instance.
 */
internal class MarkerClustering<T : ClusterItem> private constructor(
  private val style: GoogleMapClusterStyle?,
) : AbstractAlgorithm<T>() {
  private val items = LinkedHashSet<T>()
  private var index: ClusterIndex? = null
  private var indexed: List<T> = emptyList()

  /** The last Google zoom that clusters; below 0 when clustering is off. */
  val lastClusteringZoom: Float = if (style == null) -1f else googleZoom(floor(style.maxZoom))

  @Synchronized override fun addItem(item: T): Boolean = items.add(item).also { if (it) index = null }

  @Synchronized override fun addItems(items: Collection<T>): Boolean = this.items.addAll(items).also { if (it) index = null }

  @Synchronized override fun clearItems() {
    items.clear()
    index = null
  }

  @Synchronized override fun removeItem(item: T): Boolean = items.remove(item).also { if (it) index = null }

  @Synchronized override fun removeItems(items: Collection<T>): Boolean = this.items.removeAll(items.toSet()).also { if (it) index = null }

  @Synchronized override fun updateItem(item: T): Boolean {
    if (!items.contains(item)) return false
    index = null
    return true
  }

  @Synchronized override fun getItems(): Collection<T> = ArrayList(items)

  override fun setMaxDistanceBetweenClusteredItems(maxDistance: Int) = Unit

  override fun getMaxDistanceBetweenClusteredItems(): Int = style?.radius?.roundToInt() ?: 0

  @Synchronized override fun getClusters(zoom: Float): Set<Cluster<T>> {
    if (style == null || zoom > lastClusteringZoom + 1f) return items.mapTo(LinkedHashSet()) { single(it) }
    val index = index ?: ClusterIndex(
      items.map { ClusterPoint("", it.position.latitude, it.position.longitude) },
      style.radius,
      floor(style.maxZoom).toInt(),
    ).also {
      index = it
      indexed = items.toList()
    }
    val level = index.level(sharedZoom(zoom))
    val clusters = LinkedHashSet<Cluster<T>>()
    index.nodes(sharedZoom(zoom)).forEachIndexed { position, node ->
      val point = node.point
      if (point != null) {
        clusters.add(single(indexed[point]))
      } else {
        val cluster = StaticCluster<T>(LatLng(node.latitude, node.longitude))
        index.points(position, level).forEach { cluster.add(indexed[it]) }
        clusters.add(cluster)
      }
    }
    return clusters
  }

  private fun single(item: T): Cluster<T> = StaticCluster<T>(item.position).also { it.add(item) }

  companion object {
    fun <T : ClusterItem> of(style: GoogleMapClusterStyle?): MarkerClustering<T> = MarkerClustering(style)
  }
}
