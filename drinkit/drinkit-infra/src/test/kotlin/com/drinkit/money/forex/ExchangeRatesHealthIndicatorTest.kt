package com.drinkit.money.forex

import com.drinkit.money.forex.ecb.EuropeanCentralBankClient
import com.drinkit.money.forex.ecb.EuropeanCentralBankProvider
import com.drinkit.money.forex.exchangerateapi.ExchangeRateApiClient
import com.drinkit.money.forex.exchangerateapi.ExchangeRateApiProperties
import com.drinkit.money.forex.exchangerateapi.ExchangeRateApiProvider
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import org.springframework.boot.health.contributor.Status

internal class ExchangeRatesHealthIndicatorTest {

    private val exchangeRateApi = ExchangeRateApiProvider(
        ExchangeRateApiProperties(apiKey = "api-key"),
        unusedApiClient,
    )
    private val exchangeRateApiWithoutKey = ExchangeRateApiProvider(
        ExchangeRateApiProperties(apiKey = ""),
        unusedApiClient,
    )
    private val ecb = EuropeanCentralBankProvider(unusedEcbClient)

    @Test
    fun `names the ExchangeRate API provider when its key is set`() {
        // When
        val health = ExchangeRatesHealthIndicator(listOf(ecb, exchangeRateApi)).health()

        // Then
        health.details["provider"] shouldBe "ExchangeRateApiProvider"
    }

    @Test
    fun `names the ECB provider without the ExchangeRate API key`() {
        // When
        val health = ExchangeRatesHealthIndicator(listOf(exchangeRateApiWithoutKey, ecb)).health()

        // Then
        health.details["provider"] shouldBe "EuropeanCentralBankProvider"
    }

    @Test
    fun `is up when a provider is available, without calling it`() {
        // When
        val health = ExchangeRatesHealthIndicator(listOf(exchangeRateApi)).health()

        // Then
        health.status shouldBe Status.UP
    }

    @Test
    fun `is unknown, never down, when no provider is available`() {
        // When
        val health = ExchangeRatesHealthIndicator(listOf(exchangeRateApiWithoutKey)).health()

        // Then
        health.status shouldBe Status.UNKNOWN
        health.details["reason"] shouldBe "no provider is available"
    }
}

private val unusedApiClient = object : ExchangeRateApiClient {
    override fun fetchLatestRates(apiKey: String, baseCurrency: String) = error(
        "the health component called the provider",
    )
}

private val unusedEcbClient = object : EuropeanCentralBankClient {
    override fun fetchDailyExchangeRates() = error("the health component called the provider")
}
