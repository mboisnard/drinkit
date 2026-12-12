package com.drinkit.money.forex.exchangerateapi

import com.drinkit.money.core.Currency
import com.drinkit.money.core.ExchangeRate
import com.drinkit.money.forex.spi.ExchangeRateProvider
import io.github.oshai.kotlinlogging.KotlinLogging
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.runBlocking
import org.springframework.stereotype.Service
import org.springframework.web.client.RestClientException

@Service
internal class ExchangeRateApiProvider(
    private val properties: ExchangeRateApiProperties,
    private val exchangeRateApiClient: ExchangeRateApiClient,
    private val dispatcher: CoroutineDispatcher = Dispatchers.IO,
) : ExchangeRateProvider {

    private val logger = KotlinLogging.logger {}

    override fun fetchRates(baseCurrencies: Set<Currency>): List<ExchangeRate> {
        if (baseCurrencies.isEmpty()) {
            return emptyList()
        }

        if (!isAvailable()) {
            logger.warn { "ExchangeRate API key not found, returning no rates" }
            return emptyList()
        }

        logger.info { "Fetching exchange rates from ExchangeRate API for base currencies: $baseCurrencies" }

        val allRates = runBlocking(dispatcher) {
            baseCurrencies.map { baseCurrency ->
                async {
                    try {
                        val apiResponse = exchangeRateApiClient.fetchLatestRates(
                            apiKey = properties.apiKey,
                            baseCurrency = baseCurrency.code,
                        )

                        if (apiResponse.result != "success") {
                            logger.error {
                                "ExchangeRate API returned error for ${baseCurrency.code}: ${apiResponse.errorType}"
                            }
                            return@async emptyList()
                        }

                        apiResponse.conversionRates.mapNotNull { (currencyCode, rate) ->
                            val targetCurrency = Currency.fromCode(currencyCode) ?: return@mapNotNull null
                            if (targetCurrency == baseCurrency) return@mapNotNull null

                            ExchangeRate.from(
                                source = baseCurrency,
                                target = targetCurrency,
                                value = rate,
                            )
                        }
                    } catch (ex: RestClientException) {
                        // The class name only: a message can hold the request URI, whose path carries the API key
                        logger.error {
                            "Failed to fetch exchange rates from ExchangeRate API for ${baseCurrency.code}: " +
                                ex::class.simpleName
                        }
                        emptyList()
                    }
                }
            }.awaitAll().flatten()
        }

        logger.info {
            "Fetched ${allRates.size} exchange rates from ExchangeRate API " +
                "across ${baseCurrencies.size} base currencies"
        }

        return allRates
    }

    override fun isAvailable(): Boolean = properties.apiKey.isNotBlank()

    override fun priority(): Int = 1 // Higher priority than ECB
}
