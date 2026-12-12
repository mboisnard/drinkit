package com.drinkit.money.forex

import com.drinkit.money.forex.spi.ExchangeRateProvider
import com.drinkit.money.forex.spi.availableByPriority
import org.springframework.boot.health.contributor.Health
import org.springframework.boot.health.contributor.HealthIndicator
import org.springframework.stereotype.Component

// Names the provider in use without calling it: the anonymous /actuator/health would spend its quota, and the
// http.client.requests metrics of its client tell whether it answers
@Component
internal class ExchangeRatesHealthIndicator(private val providers: List<ExchangeRateProvider>) : HealthIndicator {

    override fun health(): Health {
        val provider = providers.availableByPriority().firstOrNull()
            ?: return Health.unknown().withDetail("reason", "no provider is available").build()

        return Health.up().withDetail("provider", provider::class.simpleName.orEmpty()).build()
    }
}
