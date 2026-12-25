package com.drinkit.featuremanagement

import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

internal abstract class FeatureFlagsTestContract {

    private val ada = FlagSubject("ada")
    private val featureFlags: FeatureFlags by lazy { fetchFeatureFlags() }

    abstract fun fetchFeatureFlags(): FeatureFlags

    abstract fun givenFlag(flag: String, enabled: Boolean)

    @Test
    fun `tells that a flag switched on is enabled`() {
        // Given
        givenFlag("dark-mode", enabled = true)

        // When
        val enabled = featureFlags.isEnabled("dark-mode", ada)

        // Then
        enabled shouldBe true
    }

    @Test
    fun `tells that a flag switched off is disabled, whatever the default`() {
        // Given
        givenFlag("dark-mode", enabled = false)

        // When
        val enabled = featureFlags.isEnabled("dark-mode", ada, default = true)

        // Then
        enabled shouldBe false
    }

    @Test
    fun `falls back to the default for a flag it does not know`() {
        // When
        val enabled = featureFlags.isEnabled("unknown", ada, default = true)

        // Then
        enabled shouldBe true
    }

    @Test
    fun `gives the value of a flag with the reason its provider resolved it for`() {
        // Given
        givenFlag("dark-mode", enabled = true)

        // When
        val evaluation = featureFlags.evaluate("dark-mode")

        // Then
        evaluation shouldBe FlagEvaluation(enabled = true, reason = "STATIC")
    }

    @Test
    fun `gives the default of a flag it does not know, with the reason of an error`() {
        // When
        val evaluation = featureFlags.evaluate("unknown", default = true)

        // Then
        evaluation shouldBe FlagEvaluation(enabled = true, reason = "ERROR")
    }
}
