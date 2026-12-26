package com.drinkit.money.forex.spi

import com.drinkit.money.core.Currency.EUR
import com.drinkit.money.core.Currency.USD
import com.drinkit.money.core.ExchangeRate

internal class FakeExchangeRateProviderTest : ExchangeRateProviderTestContract() {

    override fun fetchProvider(): ExchangeRateProvider =
        FakeExchangeRateProvider(ratesToReturn = listOf(ExchangeRate.from(EUR, USD, "1.10".toBigDecimal())))
}
