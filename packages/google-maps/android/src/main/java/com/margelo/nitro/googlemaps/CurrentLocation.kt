package com.margelo.nitro.googlemaps

import android.annotation.SuppressLint
import android.content.Context
import android.location.Location
import android.location.LocationManager
import android.os.CancellationSignal
import androidx.core.content.ContextCompat
import androidx.core.location.LocationManagerCompat
import androidx.core.util.Consumer

/** One fresh location fix from the best enabled provider, or null when none answers. */
internal object CurrentLocation {
  @SuppressLint("MissingPermission")
  fun fetch(context: Context, completion: (Location?) -> Unit) {
    val manager = ContextCompat.getSystemService(context, LocationManager::class.java) ?: return completion(null)
    val provider = listOf(LocationManager.FUSED_PROVIDER, LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER)
      .firstOrNull { runCatching { manager.isProviderEnabled(it) }.getOrDefault(false) }
      ?: return completion(null)
    LocationManagerCompat.getCurrentLocation(manager, provider, null as CancellationSignal?, ContextCompat.getMainExecutor(context), Consumer<Location?> { location ->
      completion(location ?: runCatching { manager.getLastKnownLocation(provider) }.getOrNull())
    })
  }
}
