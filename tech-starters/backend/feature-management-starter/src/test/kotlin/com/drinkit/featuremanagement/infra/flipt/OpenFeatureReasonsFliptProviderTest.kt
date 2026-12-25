package com.drinkit.featuremanagement.infra.flipt

import dev.openfeature.sdk.Reason
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import org.junit.jupiter.params.ParameterizedTest
import org.junit.jupiter.params.provider.CsvSource

internal class OpenFeatureReasonsFliptProviderTest {

    @ParameterizedTest
    @CsvSource(
        "MATCH_EVALUATION_REASON, TARGETING_MATCH",
        "FLAG_DISABLED_EVALUATION_REASON, DISABLED",
        "DEFAULT_EVALUATION_REASON, DEFAULT",
        "UNKNOWN_EVALUATION_REASON, UNKNOWN",
    )
    fun `names the reason of a Flipt evaluation as OpenFeature does`(flipt: String, openFeature: String) {
        // When
        val reason = openFeatureReasonOf(flipt)

        // Then
        reason.name shouldBe openFeature
    }

    @Test
    fun `names a reason Flipt adds later as unknown, rather than failing the evaluation`() {
        // When
        val reason = openFeatureReasonOf("SEGMENT_EVALUATION_REASON")

        // Then
        reason shouldBe Reason.UNKNOWN
    }
}
