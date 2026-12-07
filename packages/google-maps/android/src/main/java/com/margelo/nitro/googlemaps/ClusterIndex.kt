package com.margelo.nitro.googlemaps

import kotlin.math.PI
import kotlin.math.atan
import kotlin.math.floor
import kotlin.math.ln
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.sin
import kotlin.math.sinh

// The Kotlin twin of the Apple Maps engine's ios/ClusterIndex.swift (and of this package's iOS
// copy): the same merge, so Google Maps, Apple Maps and MapLibre draw the same bubbles. Change one,
// change the others; native-checks/cluster-index runs the same checks on both.

/** The width of the zoom-0 world in points: the world the shared zoom counts on. */
internal const val WORLD_SIZE = 512.0

/** A point to cluster: its id and where it sits on the zoom-0 world (Web Mercator). */
internal class ClusterPoint(val id: String, latitude: Double, longitude: Double) {
  val x: Double = (longitude + 180) / 360 * WORLD_SIZE
  val y: Double

  init {
    val sine = sin(min(max(latitude, -85.05112878), 85.05112878) * PI / 180)
    y = (0.5 - ln((1 + sine) / (1 - sine)) / (4 * PI)) * WORLD_SIZE
  }
}

/** One thing to draw at a zoom: a lone point, or a cluster of `count` points around (x, y). */
internal class ClusterNode(
  /** The point's id, or a cluster id that is unique at its zoom. */
  val id: String,
  val x: Double,
  val y: Double,
  val count: Int,
  /** The lone point's index in the points, null for a cluster. */
  val point: Int?,
  /** The nodes one zoom in that this one merged (indices into that zoom's nodes). */
  val children: IntArray,
) {
  val isCluster: Boolean get() = point == null
  val latitude: Double get() = atan(sinh(PI * (1 - 2 * y / WORLD_SIZE))) * 180 / PI
  val longitude: Double get() = x / WORLD_SIZE * 360 - 180
}

/**
 * Markers merged the way MapLibre's clustered sources merge them (supercluster): at each whole zoom
 * up to `maxZoom`, every node takes in the nodes within `radius` screen points of it, from the
 * deepest zoom up, so a cluster at one zoom is made of the nodes one zoom in. Above `maxZoom` every
 * point stands alone. Zooms here are shared zooms (a 512-point world), not Google's.
 */
internal class ClusterIndex(points: List<ClusterPoint>, radius: Double, maxZoom: Int) {
  val maxZoom: Int = max(0, maxZoom)

  /** Nodes by zoom, 0 through maxZoom + 1 (the lone points). */
  private val levels: Array<List<ClusterNode>>

  init {
    val built = Array<List<ClusterNode>>(this.maxZoom + 2) { emptyList() }
    built[this.maxZoom + 1] = points.mapIndexed { index, point ->
      ClusterNode(point.id, point.x, point.y, 1, index, IntArray(0))
    }
    for (zoom in this.maxZoom downTo 0) {
      built[zoom] = merge(built[zoom + 1], radius / 2.0.pow(zoom), zoom)
    }
    levels = built
  }

  /** What shows at a camera zoom: the nodes of its whole zoom (MapLibre clusters by tile zoom). */
  fun nodes(atZoom: Double): List<ClusterNode> = levels[level(atZoom)]

  /** The whole zoom whose nodes show at a camera zoom; a hair under a whole zoom counts as it. */
  fun level(atZoom: Double): Int {
    if (!atZoom.isFinite()) return maxZoom + 1
    return min(max(floor(atZoom + ZOOM_TOLERANCE).toInt(), 0), maxZoom + 1)
  }

  /** The zoom at which a cluster shown at `level` splits into more than one node. */
  fun expansionZoom(index: Int, level: Int): Int {
    var zoom = level
    var node = levels[level][index]
    while (zoom <= maxZoom) {
      zoom += 1
      if (node.children.size != 1) break
      node = levels[zoom][node.children[0]]
    }
    return zoom
  }

  /** The points a node stands for, as indices into the points. */
  fun points(index: Int, level: Int): List<Int> {
    val node = levels[level][index]
    node.point?.let { return listOf(it) }
    return node.children.flatMap { points(it, level + 1) }
  }

  companion object {
    const val ZOOM_TOLERANCE = 0.001

    /**
     * One zoom's nodes: each node not yet taken takes every untaken node within `radius` (in
     * zoom-0 points) into a cluster at their weighted centre; a node with no neighbour carries over.
     */
    private fun merge(nodes: List<ClusterNode>, radius: Double, zoom: Int): List<ClusterNode> {
      val grid = HashMap<Long, MutableList<Int>>()
      nodes.forEachIndexed { index, node -> grid.getOrPut(cell(node.x, node.y, radius)) { ArrayList(2) }.add(index) }
      val taken = BooleanArray(nodes.size)
      val merged = ArrayList<ClusterNode>(nodes.size)
      val squared = radius * radius
      for ((index, node) in nodes.withIndex()) {
        if (taken[index]) continue
        taken[index] = true
        val members = arrayListOf(index)
        val cx = floor(node.x / radius).toLong()
        val cy = floor(node.y / radius).toLong()
        for (dx in -1..1) {
          for (dy in -1..1) {
            val bucket = grid[key(cx + dx, cy + dy)] ?: continue
            for (other in bucket) {
              if (taken[other]) continue
              val candidate = nodes[other]
              val ex = candidate.x - node.x
              val ey = candidate.y - node.y
              if (ex * ex + ey * ey <= squared) {
                taken[other] = true
                members.add(other)
              }
            }
          }
        }
        if (members.size == 1) {
          merged.add(ClusterNode(node.id, node.x, node.y, node.count, node.point, intArrayOf(index)))
          continue
        }
        var count = 0
        var x = 0.0
        var y = 0.0
        for (member in members) {
          val other = nodes[member]
          count += other.count
          x += other.x * other.count
          y += other.y * other.count
        }
        merged.add(
          ClusterNode("cluster:$zoom:${nodes[members[0]].id}", x / count, y / count, count, null, members.toIntArray()),
        )
      }
      return merged
    }

    private fun cell(x: Double, y: Double, size: Double): Long = key(floor(x / size).toLong(), floor(y / size).toLong())

    private fun key(x: Long, y: Long): Long = (x shl 32) xor (y and 0xffffffffL)
  }
}
