package com.margelo.nitro.googlemaps

import com.google.maps.android.clustering.Cluster
import com.google.maps.android.clustering.ClusterItem
import com.google.maps.android.clustering.algo.Algorithm
import com.google.maps.android.clustering.algo.NonHierarchicalDistanceBasedAlgorithm
import com.google.maps.android.clustering.algo.StaticCluster

/**
 * Which markers merge, at a (whole) Google zoom: within `radius` points of each other up to the
 * style's last clustering zoom, none above it or with clustering off. Every marker shows alone
 * there. A new style is a new instance (the cluster manager caches clusters per zoom).
 */
internal class MarkerClustering<T : ClusterItem> private constructor(
  private val base: NonHierarchicalDistanceBasedAlgorithm<T>,
  /** The last Google zoom that clusters; below 0 when clustering is off. */
  val lastClusteringZoom: Float,
) : Algorithm<T> by base {
  override fun getClusters(zoom: Float): Set<Cluster<T>> {
    if (zoom > lastClusteringZoom) return base.items.mapTo(LinkedHashSet()) { item -> StaticCluster<T>(item.position).also { it.add(item) } }
    @Suppress("UNCHECKED_CAST")
    return base.getClusters(zoom) as Set<Cluster<T>>
  }

  companion object {
    fun <T : ClusterItem> of(style: GoogleMapClusterStyle?): MarkerClustering<T> {
      val base = NonHierarchicalDistanceBasedAlgorithm<T>()
      // The algorithm merges what lies within half its distance on each side.
      if (style != null) base.maxDistanceBetweenClusteredItems = (style.radius * 2).toInt().coerceAtLeast(1)
      return MarkerClustering(base, if (style == null) -1f else googleZoom(style.maxZoom))
    }
  }
}
