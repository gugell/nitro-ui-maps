package com.margelo.nitro.maplibre

import com.margelo.nitro.core.Promise

/** A locate request waiting for its fix. */
internal class PendingLocate(val promise: Promise<MapLocateResult>, val zoom: Double?)
