// Checks android/.../ClusterIndex.kt without Android: the same checks as the Swift ClusterIndex's,
// and with `dump` it prints every node at every zoom of a fixed set of markers, which check.sh
// compares with the Swift copy's dump. Run by `pnpm --filter @gugell/nitro-ui-maps-google-maps check:native`.
package com.margelo.nitro.googlemaps

import kotlin.math.abs
import kotlin.system.exitProcess

private var failures = 0

private fun check(condition: Boolean, message: String) {
  if (!condition) {
    failures += 1
    println("FAIL: $message")
  }
}

/** The markers both dumps use: a city grid with a few piles on one spot. */
internal fun dumpPoints(): List<ClusterPoint> = (0 until 600).map { i ->
  val pile = i % 7 == 0
  ClusterPoint(
    "m$i",
    if (pile) 48.2082 else 48.12 + (i * 37 % 101) * 0.0021,
    if (pile) 16.3738 else 16.25 + (i * 53 % 97) * 0.0031,
  )
}

fun main(args: Array<String>) {
  if (args.firstOrNull() == "dump") {
    val index = ClusterIndex(dumpPoints(), 60.0, 14)
    for (zoom in 0..16) {
      for (node in index.nodes(zoom.toDouble())) {
        println("$zoom ${node.id} ${node.count} ${"%.6f".format(node.latitude)} ${"%.6f".format(node.longitude)}")
      }
    }
    return
  }

  val points = listOf(
    ClusterPoint("a", 48.2082, 16.3738),
    ClusterPoint("b", 48.20835, 16.37395),
    ClusterPoint("c", 48.2300, 16.4000),
  )
  val index = ClusterIndex(points, 50.0, 14)

  val far = index.nodes(8.4)
  check(far.size == 1 && far[0].count == 3 && far[0].isCluster, "zoom 8: one cluster of 3, got ${far.map { it.id to it.count }}")
  check(abs(far[0].latitude - 48.2155) < 0.001, "zoom 8: centre between the three, got ${far[0].latitude}")

  val city = index.nodes(13.9)
  check(city.size == 2, "zoom 13: a pair and a lone marker, got ${city.map { it.id to it.count }}")
  check(city.any { it.isCluster && it.count == 2 }, "zoom 13: the close pair is a cluster")
  check(city.any { !it.isCluster && it.id == "c" }, "zoom 13: c stands alone")

  check(index.nodes(15.0).all { !it.isCluster } && index.nodes(15.0).size == 3, "above maxZoom: every marker alone")
  check(index.level(22.0) == 15 && index.level(-1.0) == 0, "levels clamp to 0 ... maxZoom + 1")
  check(index.level(11.9998) == 12 && index.level(11.99) == 11, "a zoom a hair under 12 is 12, 11.99 is 11")

  val farLevel = index.level(8.4)
  val split = index.expansionZoom(0, farLevel)
  check(split in 9..15, "expansion of the zoom-8 cluster is past 8, got $split")
  check(index.nodes(split.toDouble()).size > 1, "at the expansion zoom the cluster has split")
  check(index.nodes((split - 1).toDouble()).size == 1, "one zoom before it, it hasn't")
  val pair = city.indexOfFirst { it.isCluster }
  check(index.expansionZoom(pair, 13) == 15, "the close pair splits past maxZoom 14, at 15")
  check(index.points(pair, 13).toSet() == setOf(0, 1), "the pair stands for a and b")

  check(ClusterIndex(points, 2000.0, 14).nodes(13.0).size == 1, "radius 2000 merges all three at zoom 13")
  check(ClusterIndex(points, 50.0, 0).nodes(3.0).size == 3, "maxZoom 0: from zoom 1 every marker shows")
  check(ClusterIndex(emptyList(), 50.0, 14).nodes(5.0).isEmpty(), "no markers: nothing to draw")

  val many = (0 until 2000).map { i -> ClusterPoint("m$i", 48.15 + (i % 50) * 0.002, 16.30 + (i / 50) * 0.003) }
  val start = System.nanoTime()
  val big = ClusterIndex(many, 50.0, 14)
  val elapsed = (System.nanoTime() - start) / 1_000_000
  check(big.nodes(20.0).size == 2000, "2,000 markers all alone above maxZoom")
  check(big.nodes(10.0).sumOf { it.count } == 2000, "every marker counted once at zoom 10")
  check(elapsed < 500, "2,000 markers index in under 0.5 s, took $elapsed ms")

  if (failures > 0) {
    println("$failures failed")
    exitProcess(1)
  }
  println("ClusterIndex.kt: all checks passed (2,000 markers in $elapsed ms)")
}
