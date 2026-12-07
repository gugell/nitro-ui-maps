package com.margelo.nitro.googlemaps

import android.content.Context
import com.google.android.gms.maps.model.BitmapDescriptor
import com.google.android.gms.maps.model.BitmapDescriptorFactory

/**
 * The marker images by name, each drawn into a bitmap once: when first worn, and again only after
 * it changes. A name the app never gave falls back to the point image.
 */
internal class MarkerIcons(private val context: Context, private val density: Float) {
  private var images: Map<String, MapMarkerImage> = emptyMap()
  private var point: MapMarkerImage? = null
  private val descriptors = mutableMapOf<String, BitmapDescriptor>()

  /** Takes the new images; true when any image a marker may wear changed. */
  fun sync(newImages: Array<MapMarkerImage>, newPoint: MapMarkerImage): Boolean {
    val byName = newImages.associateBy { it.name }
    var changed = false
    for (name in images.keys + byName.keys) {
      if (images[name] != byName[name]) {
        descriptors.remove(name)
        changed = true
      }
    }
    if (point != newPoint) {
      descriptors.remove(POINT)
      changed = true
    }
    images = byName
    point = newPoint
    return changed
  }

  /** The image named `name`, or the point image when it has none or names one that doesn't exist. */
  fun descriptor(name: String?): BitmapDescriptor {
    val key = if (name != null && images.containsKey(name)) name else POINT
    descriptors[key]?.let { return it }
    val image = images[key] ?: point
    val descriptor = if (image == null) BitmapDescriptorFactory.defaultMarker() else BitmapDescriptorFactory.fromBitmap(image.toBitmap(context, density))
    descriptors[key] = descriptor
    return descriptor
  }

  private companion object {
    const val POINT = "\u0000point"
  }
}
