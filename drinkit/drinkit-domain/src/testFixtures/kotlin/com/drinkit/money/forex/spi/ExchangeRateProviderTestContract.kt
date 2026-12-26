package com.drinkit.money.forex.spi

import com.drinkit.money.core.Currency.EUR
import com.drinkit.money.core.Currency.GBP
import com.drinkit.money.core.Currency.USD
import com.drinkit.money.core.ExchangeRate
import io.kotest.matchers.collections.shouldBeEmpty
import io.kotest.matchers.collections.shouldContainExactly
import io.kotest.matchers.collections.shouldNotContain
import org.junit.jupiter.api.Test

abstract class ExchangeRateProviderTestContract {

    private val provider: ExchangeRateProvider by lazy { fetchProvider() }

    /** A provider whose source gives 1.10 dollars for a euro. */
    abstract fun fetchProvider(): ExchangeRateProvider

    @Test
    fun `fetches the rates of a requested currency`() {
        // When
        val rates = provider.fetchRates(setOf(EUR))

        // Then
        rates shouldContainExactly listOf(ExchangeRate.from(EUR, USD, "1.10".toBigDecimal()))
    }

    @Test
    fun `fetches no rate of a currency that is not requested`() {
        // When
        val rates = provider.fetchRates(setOf(GBP))

        // Then
        rates.map { it.source } shouldNotContain EUR
    }

    @Test
    fun `fetches no rate when no currency is requested`() {
        // When
        val rates = provider.fetchRates(emptySet())

        // Then
        rates.shouldBeEmpty()
    }
}
