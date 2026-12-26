package com.drinkit.money.forex.exchangerateapi

import com.drinkit.money.core.Currency
import com.drinkit.money.core.ExchangeRate
import com.drinkit.money.forex.spi.ExchangeRateProvider
import com.drinkit.money.forex.spi.ExchangeRateProviderTestContract
import io.kotest.matchers.collections.shouldBeEmpty
import io.kotest.matchers.collections.shouldContainExactly
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import java.math.BigDecimal

internal class ExchangeRateApiProviderTest : ExchangeRateProviderTestContract() {

    private val client = FakeExchangeRateApiClient(validApiKey = "api-key")

    override fun fetchProvider(): ExchangeRateProvider =
        ExchangeRateApiProvider(ExchangeRateApiProperties(apiKey = "api-key"), client)

    @Test
    fun `fetches the rates with the configured API key`() {
        // Given
        val provider = ExchangeRateApiProvider(ExchangeRateApiProperties(apiKey = "api-key"), client)

        // When
        val rates = provider.fetchRates(setOf(Currency.EUR))

        // Then
        rates shouldContainExactly listOf(ExchangeRate.from(Currency.EUR, Currency.USD, "1.10".toBigDecimal()))
    }

    @Test
    fun `returns no rates when the API refuses the key`() {
        // Given
        val provider = ExchangeRateApiProvider(ExchangeRateApiProperties(apiKey = "revoked-key"), client)

        // When
        val rates = provider.fetchRates(setOf(Currency.EUR))

        // Then
        rates.shouldBeEmpty()
    }

    @Test
    fun `returns no rates without an API key, without calling the API`() {
        // Given an API that answers the empty key, so a call would return rates
        val provider = ExchangeRateApiProvider(
            ExchangeRateApiProperties(apiKey = ""),
            FakeExchangeRateApiClient(validApiKey = ""),
        )

        // When
        val rates = provider.fetchRates(setOf(Currency.EUR))

        // Then
        rates.shouldBeEmpty()
    }

    @Test
    fun `is available only with an API key`() {
        // When & Then
        ExchangeRateApiProvider(ExchangeRateApiProperties(apiKey = "api-key"), client).isAvailable() shouldBe true
        ExchangeRateApiProvider(ExchangeRateApiProperties(apiKey = " "), client).isAvailable() shouldBe false
    }
}

private class FakeExchangeRateApiClient(private val validApiKey: String) : ExchangeRateApiClient {

    override fun fetchLatestRates(apiKey: String, baseCurrency: String) = if (apiKey == validApiKey) {
        ExchangeRateApiResponse(
            result = "success",
            baseCode = baseCurrency,
            conversionRates = mapOf(baseCurrency to BigDecimal.ONE, "USD" to "1.10".toBigDecimal()),
        )
    } else {
        ExchangeRateApiResponse(
            result = "error",
            baseCode = baseCurrency,
            conversionRates = emptyMap(),
            errorType = "invalid-key",
        )
    }
}
