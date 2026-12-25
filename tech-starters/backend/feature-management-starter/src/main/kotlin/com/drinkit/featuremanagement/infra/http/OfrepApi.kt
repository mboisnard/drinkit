package com.drinkit.featuremanagement.infra.http

import com.drinkit.featuremanagement.Assignment
import com.drinkit.featuremanagement.Experiments
import com.drinkit.featuremanagement.FeatureFlags
import com.drinkit.kotlin.sha256
import com.fasterxml.jackson.annotation.JsonInclude
import dev.openfeature.sdk.Reason
import org.springframework.http.CacheControl
import org.springframework.http.HttpHeaders
import org.springframework.http.HttpStatus
import org.springframework.http.MediaType
import org.springframework.web.server.ResponseStatusException
import org.springframework.web.servlet.function.ServerRequest
import org.springframework.web.servlet.function.ServerResponse
import org.springframework.web.servlet.function.body
import tools.jackson.databind.json.JsonMapper

internal const val OFREP_BULK_PATH = "/ofrep/v1/evaluate/flags"
internal const val EXPOSURES_PATH = "/experiments/{key}/exposures"

private val KEY = Regex("^[a-z0-9][a-z0-9-]{0,99}$")
private const val MAX_KEYS = 50
private const val MAX_VARIANT_LENGTH = 64
private const val ETAG_HEX_LENGTH = 32

/** OpenFeature: OFREP, bulk evaluation (`POST /ofrep/v1/evaluate/flags`, ETag and 304). */
internal class OfrepApi(
    private val flags: FeatureFlags,
    private val experiments: Experiments,
    private val jsonMapper: JsonMapper,
) {

    fun evaluate(request: ServerRequest): ServerResponse {
        val asked = request.body<OfrepRequest>().context

        val evaluated = asked.flagKeys.map {
            val evaluation = flags.evaluate(it)
            OfrepFlag(it, evaluation.enabled, ofrepReasonOf(evaluation.reason))
        } + asked.experimentKeys.map {
            val assignment = experiments.assign(it)
            OfrepFlag(it, assignment.variant, reasonOf(assignment), assignment.variant)
        }
        val body = jsonMapper.writeValueAsString(OfrepResponse(evaluated))
        val etag = "\"${body.sha256().take(ETAG_HEX_LENGTH)}\""

        val notModified = etag in request.headers().header(HttpHeaders.IF_NONE_MATCH)
        val response = (if (notModified) ServerResponse.status(HttpStatus.NOT_MODIFIED) else ServerResponse.ok())
            .header(HttpHeaders.ETAG, etag)
            .cacheControl(CacheControl.noStore().cachePrivate())

        return if (notModified) response.build() else response.contentType(MediaType.APPLICATION_JSON).body(body)
    }

    // Without a drawn variant, the gate evaluated again says why: switched off, a targeting rule, or an error
    private fun reasonOf(assignment: Assignment) =
        if (assignment.inExperiment) Reason.SPLIT else ofrepReasonOf(flags.evaluate(assignment.experiment).reason)

    // The variant is assigned again, so that a forged or outdated report counts nothing
    fun reportExposure(request: ServerRequest): ServerResponse {
        val experiment = request.pathVariable("key").takeIf(KEY::matches)
            ?: throw ResponseStatusException(HttpStatus.BAD_REQUEST)
        val reported = request.body<ExposureReport>()

        val assignment = experiments.assign(experiment)
        if (assignment.variant == reported.variant) experiments.trackExposure(assignment)

        return ServerResponse.noContent().build()
    }
}

internal data class OfrepRequest(val context: AskedKeys = AskedKeys())

internal data class AskedKeys(val flags: String = "", val experiments: String = "") {

    val flagKeys = keysOf(flags)
    val experimentKeys = keysOf(experiments)

    init {
        require(flagKeys.size + experimentKeys.size <= MAX_KEYS) { "At most $MAX_KEYS keys" }
        require((flagKeys + experimentKeys).all(KEY::matches)) { "A key is kebab case, 100 characters at most" }
    }
}

// The five reasons OFREP lists: it has no DEFAULT, the flag's own value, which no rule chose
private fun ofrepReasonOf(reason: String): Reason = when (val known = Reason.entries.find { it.name == reason }) {
    Reason.STATIC, Reason.TARGETING_MATCH, Reason.SPLIT, Reason.DISABLED -> known
    Reason.DEFAULT -> Reason.STATIC
    Reason.CACHED, Reason.ERROR, Reason.UNKNOWN, null -> Reason.UNKNOWN
}

private fun keysOf(keys: String) = keys.split(',').mapNotNull { it.trim().takeIf(String::isNotEmpty) }.toSet()

internal data class OfrepResponse(val flags: List<OfrepFlag>)

@JsonInclude(JsonInclude.Include.NON_NULL)
internal data class OfrepFlag(val key: String, val value: Any, val reason: Reason, val variant: String? = null)

internal data class ExposureReport(val variant: String) {
    init {
        require(variant.length <= MAX_VARIANT_LENGTH) { "A variant holds $MAX_VARIANT_LENGTH characters at most" }
    }
}
