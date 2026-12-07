package com.margelo.nitro.googlemaps

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import com.margelo.nitro.renderer.AndroidHost
import java.util.UUID

/** Asks for the location permission (fine or coarse) when the app asks to locate the user. */
internal object LocationPermission {
  private val permissions = arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION)

  fun isGranted(context: Context): Boolean =
    permissions.any { ContextCompat.checkSelfPermission(context, it) == PackageManager.PERMISSION_GRANTED }

  fun request(completion: (Boolean) -> Unit) {
    val activity = AndroidHost.activity
    if (isGranted(activity)) return completion(true)
    val key = "nitro-ui-maps-location-${UUID.randomUUID()}"
    var launcher: ActivityResultLauncher<Array<String>>? = null
    launcher = activity.activityResultRegistry.register(key, ActivityResultContracts.RequestMultiplePermissions()) { results ->
      launcher?.unregister()
      completion(results.values.any { it })
    }
    launcher.launch(permissions)
  }
}
