package com.drinkit.featuremanagement.infra.flipt

import dev.openfeature.contrib.providers.flipt.FliptProvider
import dev.openfeature.contrib.providers.flipt.FliptProviderConfig
import dev.openfeature.sdk.EvaluationContext
import dev.openfeature.sdk.ProviderEvaluation
import dev.openfeature.sdk.Reason
import io.flipt.api.evaluation.models.EvaluationReason

// The provider passes Flipt's reasons on as Flipt names them, which OpenFeature and OFREP do not know
internal class OpenFeatureReasonsFliptProvider(config: FliptProviderConfig) : FliptProvider(config) {

    override fun getBooleanEvaluation(
        key: String,
        defaultValue: Boolean,
        ctx: EvaluationContext,
    ): ProviderEvaluation<Boolean> =
        super.getBooleanEvaluation(key, defaultValue, ctx).apply { reason = openFeatureReasonOf(reason).name }
}

// The provider hands the reason over as the toString of Flipt's enum
internal fun openFeatureReasonOf(fliptReason: String?): Reason =
    when (EvaluationReason.entries.find { it.toString() == fliptReason }) {
        EvaluationReason.MATCH_EVALUATION_REASON -> Reason.TARGETING_MATCH
        EvaluationReason.FLAG_DISABLED_EVALUATION_REASON -> Reason.DISABLED
        EvaluationReason.DEFAULT_EVALUATION_REASON -> Reason.DEFAULT
        EvaluationReason.UNKNOWN_EVALUATION_REASON, null -> Reason.UNKNOWN
    }
