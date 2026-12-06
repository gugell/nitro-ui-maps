package com.margelo.nitro.maplibre

import android.content.Context
import android.os.Handler
import android.os.Looper
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors
import org.maplibre.android.maps.Style

/**
 * Keeps the style's marker images in step with the wanted set: new or changed images are drawn on a
 * background thread and added on the main one, images no longer wanted are removed, unchanged ones
 * are left alone.
 */
internal class MarkerImageSync(private val context: Context, private val density: Float) {
  private val drawn = HashMap<String, String>()
  private var generation = 0
  private val main = Handler(Looper.getMainLooper())

  /** A new style holds no images. */
  fun reset() {
    drawn.clear()
    generation++
  }

  fun sync(images: Array<MapMarkerImage>, style: Style) {
    val current = ++generation
    val wanted = LinkedHashMap<String, MapMarkerImage>()
    for (image in images) wanted.putIfAbsent(image.name, image)
    val gone = drawn.keys.filter { it !in wanted }
    for (name in gone) {
      style.removeImage(name)
      drawn.remove(name)
    }
    val changed = wanted.values.filter { drawn[it.name] != it.cacheKey }
    if (changed.isEmpty()) return
    IMAGE_THREAD.execute {
      val rendered = changed.map { Triple(it.name, it.cacheKey, it.toBitmap(context, density)) }
      main.post {
        // A later sync or a new style supersedes this one (the later sync draws what this one would have).
        if (current != generation || !style.isFullyLoaded) return@post
        for ((name, key, bitmap) in rendered) {
          style.addImage(name, bitmap)
          drawn[name] = key
        }
      }
    }
  }
}

/** One drawing thread for every map (a thread per map would outlive maps that are gone). */
private val IMAGE_THREAD: ExecutorService = Executors.newSingleThreadExecutor { task ->
  Thread(task, "nitro-maplibre-marker-images").apply { isDaemon = true }
}

/** Everything that changes how the image looks. */
internal val MapMarkerImage.cacheKey: String
  get() = "$shape|$size|$fillColor|$borderColor|$borderWidth|${androidDrawable ?: ""}|$glyphColor"
