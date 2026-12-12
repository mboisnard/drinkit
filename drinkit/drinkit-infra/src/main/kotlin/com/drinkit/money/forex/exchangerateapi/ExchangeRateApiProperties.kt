package com.drinkit.money.forex.exchangerateapi

import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties("forex.exchangerate-api")
internal data class ExchangeRateApiProperties(val apiKey: String = "")
