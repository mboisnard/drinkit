package com.drinkit.scheduler.infra

import org.springframework.boot.context.properties.ConfigurationProperties
import java.time.Duration

@ConfigurationProperties(prefix = "starters.scheduler")
internal data class SchedulerProperties(
    val enabled: Boolean = true,
    val pollingInterval: Duration = Duration.parse("PT10S"),
)
