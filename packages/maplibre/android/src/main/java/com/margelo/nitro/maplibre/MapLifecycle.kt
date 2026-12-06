package com.margelo.nitro.maplibre

import android.view.View
import org.maplibre.android.maps.MapView

/** MapView's lifecycle follows the view's window: started while attached, stopped when not. */
internal class MapLifecycle(private val mapView: MapView) : View.OnAttachStateChangeListener {
  override fun onViewAttachedToWindow(view: View) {
    mapView.onStart()
    mapView.onResume()
  }

  override fun onViewDetachedFromWindow(view: View) {
    mapView.onPause()
    mapView.onStop()
  }
}
