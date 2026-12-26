package com.drinkit.money.forex.spi

import com.drinkit.money.core.Currency
import com.drinkit.money.core.ExchangeRate

class FakeExchangeRateProvider(
    private val isAvailable: Boolean = true,
    private val priority: Int = 1,
    private val ratesToReturn: List<ExchangeRate> = emptyList(),
    private val shouldThrowException: Boolean = false,
) : ExchangeRateProvider {

    var fetchRatesWasCalled: Boolean = false
        private set

    var lastRequestedCurrencies: Set<Currency>? = null
        private set

    override fun fetchRates(baseCurrencies: Set<Currency>): List<ExchangeRate> {
        fetchRatesWasCalled = true
        lastRequestedCurrencies = baseCurrencies

        if (shouldThrowException) {
            error("Provider failed")
        }

        return ratesToReturn.filter { it.source in baseCurrencies }
    }

    override fun isAvailable(): Boolean = isAvailable

    override fun priority(): Int = priority
}
