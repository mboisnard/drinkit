package com.drinkit.money.forex.exchangerateapi

import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import org.springframework.boot.context.properties.bind.Binder
import org.springframework.core.env.StandardEnvironment
import org.springframework.core.env.SystemEnvironmentPropertySource

internal class ExchangeRateApiPropertiesTest {

    @Test
    fun `reads the API key from its environment variable`() {
        // Given
        val environment = StandardEnvironment().apply {
            propertySources.addFirst(
                SystemEnvironmentPropertySource(
                    StandardEnvironment.SYSTEM_ENVIRONMENT_PROPERTY_SOURCE_NAME,
                    mapOf("FOREX_EXCHANGERATEAPI_APIKEY" to "api-key"),
                ),
            )
        }

        // When
        val properties = Binder.get(environment)
            .bindOrCreate("forex.exchangerate-api", ExchangeRateApiProperties::class.java)

        // Then
        properties.apiKey shouldBe "api-key"
    }
}
