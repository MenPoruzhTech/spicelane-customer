package com.spicylane_customer

import android.app.Activity
import android.content.Intent
import android.content.IntentSender
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.google.android.gms.common.api.ApiException
import com.google.android.gms.common.api.ResolvableApiException
import com.google.android.gms.location.LocationRequest
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.LocationSettingsRequest
import com.google.android.gms.location.LocationSettingsStatusCodes
import com.google.android.gms.location.Priority

/**
 * Shows the Google Play "Turn on location" system dialog when device location is off.
 */
class LocationSettingsModule(
  private val reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext), ActivityEventListener {

  private var pendingPromise: Promise? = null

  init {
    reactContext.addActivityEventListener(this)
  }

  override fun getName(): String = "SpicyLaneLocationSettings"

  @ReactMethod
  fun promptForEnableLocation(promise: Promise) {
    val activity = reactContext.currentActivity
    if (activity == null) {
      promise.reject("NO_ACTIVITY", "No foreground activity available.")
      return
    }

    if (pendingPromise != null) {
      promise.reject("IN_PROGRESS", "A location settings prompt is already in progress.")
      return
    }

    pendingPromise = promise

    val locationRequest =
      LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, 10_000L).build()

    val settingsRequest =
      LocationSettingsRequest.Builder()
        .addLocationRequest(locationRequest)
        .setAlwaysShow(true)
        .build()

    val settingsClient = LocationServices.getSettingsClient(activity)
    settingsClient
      .checkLocationSettings(settingsRequest)
      .addOnSuccessListener {
        resolvePending(true)
      }
      .addOnFailureListener { exception ->
        val statusCode =
          (exception as? ApiException)?.statusCode
            ?: LocationSettingsStatusCodes.SETTINGS_CHANGE_UNAVAILABLE

        when (statusCode) {
          LocationSettingsStatusCodes.RESOLUTION_REQUIRED -> {
            try {
              val resolvable = exception as ResolvableApiException
              resolvable.startResolutionForResult(activity, REQUEST_CHECK_SETTINGS)
            } catch (sendEx: IntentSender.SendIntentException) {
              rejectPending("SEND_INTENT", sendEx.message)
            } catch (castEx: ClassCastException) {
              rejectPending("UNRESOLVABLE", castEx.message)
            }
          }
          LocationSettingsStatusCodes.SETTINGS_CHANGE_UNAVAILABLE -> {
            rejectPending(
              "UNAVAILABLE",
              "Location settings cannot be changed on this device.",
            )
          }
          else -> {
            rejectPending("FAILED", exception.message)
          }
        }
      }
  }

  override fun onActivityResult(
    activity: Activity,
    requestCode: Int,
    resultCode: Int,
    data: Intent?,
  ) {
    if (requestCode != REQUEST_CHECK_SETTINGS) {
      return
    }
    if (resultCode == Activity.RESULT_OK) {
      resolvePending(true)
    } else {
      rejectPending("CANCELLED", "User declined to enable location services.")
    }
  }

  override fun onNewIntent(intent: Intent) {
    // no-op
  }

  private fun resolvePending(enabled: Boolean) {
    pendingPromise?.resolve(enabled)
    pendingPromise = null
  }

  private fun rejectPending(code: String, message: String?) {
    pendingPromise?.reject(code, message ?: "Location settings request failed.")
    pendingPromise = null
  }

  companion object {
    private const val REQUEST_CHECK_SETTINGS = 2404
  }
}
