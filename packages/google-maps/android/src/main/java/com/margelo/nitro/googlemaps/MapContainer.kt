package com.margelo.nitro.googlemaps

import android.annotation.SuppressLint
import android.content.Context
import android.view.View
import android.widget.FrameLayout

/**
 * The view NitroUI lays out, holding Google's MapView. The MapView is made when the view first
 * reaches a window (its map id is fixed at creation, and the props have arrived by then) and
 * remade when the map id changes. The container sizes its child itself: Google's views ask for
 * layout from inside, and a host that lays out from the outside never answers them.
 */
@SuppressLint("ViewConstructor")
internal class MapContainer(context: Context) : FrameLayout(context) {
  private var layoutPosted = false
  private val layoutChildren = Runnable {
    layoutPosted = false
    measureAndLayoutChildren()
  }

  override fun onLayout(changed: Boolean, left: Int, top: Int, right: Int, bottom: Int) {
    measureAndLayoutChildren()
  }

  override fun requestLayout() {
    super.requestLayout()
    if (layoutPosted) return
    layoutPosted = true
    post(layoutChildren)
  }

  private fun measureAndLayoutChildren() {
    val width = right - left
    val height = bottom - top
    for (index in 0 until childCount) {
      val child = getChildAt(index)
      child.measure(MeasureSpec.makeMeasureSpec(width, MeasureSpec.EXACTLY), MeasureSpec.makeMeasureSpec(height, MeasureSpec.EXACTLY))
      child.layout(0, 0, width, height)
    }
  }

  /** Runs `attached` each time the container reaches a window and `detached` when it leaves. */
  fun onWindow(attached: () -> Unit, detached: () -> Unit) {
    addOnAttachStateChangeListener(object : OnAttachStateChangeListener {
      override fun onViewAttachedToWindow(view: View) = attached()
      override fun onViewDetachedFromWindow(view: View) = detached()
    })
  }
}
