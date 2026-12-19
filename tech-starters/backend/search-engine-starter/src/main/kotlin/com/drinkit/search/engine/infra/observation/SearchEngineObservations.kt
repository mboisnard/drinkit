package com.drinkit.search.engine.infra.observation

import io.micrometer.observation.Observation
import io.micrometer.observation.ObservationRegistry
import java.util.function.Supplier

/** Each call to the engine is a search.engine observation, a timer and a span, tagged with its operation and index. */
internal class SearchEngineObservations(private val observationRegistry: ObservationRegistry) {

    fun <R> observe(operation: String, index: String, call: () -> R): R =
        Observation.createNotStarted("search.engine", observationRegistry)
            .contextualName("$operation $index")
            .lowCardinalityKeyValue("operation", operation)
            .lowCardinalityKeyValue("index", index)
            .observe(Supplier { call() })
}
