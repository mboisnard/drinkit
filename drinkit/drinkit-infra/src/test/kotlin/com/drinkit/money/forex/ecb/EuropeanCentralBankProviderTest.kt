package com.drinkit.money.forex.ecb

import com.drinkit.money.forex.spi.ExchangeRateProvider
import com.drinkit.money.forex.spi.ExchangeRateProviderTestContract

internal class EuropeanCentralBankProviderTest : ExchangeRateProviderTestContract() {

    override fun fetchProvider(): ExchangeRateProvider = EuropeanCentralBankProvider(FakeEuropeanCentralBankClient())
}

private class FakeEuropeanCentralBankClient : EuropeanCentralBankClient {

    override fun fetchDailyExchangeRates() = EcbDailyExchangeRatesResponse(
        EcbOuterCube(EcbDateCube(time = "2026-12-24", rates = listOf(EcbRate("USD", "1.10".toBigDecimal())))),
    )
}
