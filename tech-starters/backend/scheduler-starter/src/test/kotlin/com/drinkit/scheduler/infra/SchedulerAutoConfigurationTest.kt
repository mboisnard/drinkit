package com.drinkit.scheduler.infra

import com.drinkit.postgresql.JooqIntegrationTest
import com.drinkit.scheduler.Recurring
import com.drinkit.scheduler.generated.jooq.DrinkitStarters
import com.drinkit.test.ControlledClock
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import io.kotest.matchers.string.shouldContain
import org.junit.jupiter.api.Test
import org.springframework.boot.autoconfigure.AutoConfigurations
import org.springframework.boot.jdbc.autoconfigure.DataSourceAutoConfiguration
import org.springframework.boot.jdbc.autoconfigure.DataSourceTransactionManagerAutoConfiguration
import org.springframework.boot.jooq.autoconfigure.JooqAutoConfiguration
import org.springframework.boot.test.context.runner.ApplicationContextRunner
import java.time.Clock

@JooqIntegrationTest(schemas = [DrinkitStarters::class])
internal class SchedulerAutoConfigurationTest {

    private val runner = ApplicationContextRunner()
        .withConfiguration(
            AutoConfigurations.of(
                DataSourceAutoConfiguration::class.java,
                DataSourceTransactionManagerAutoConfiguration::class.java,
                JooqAutoConfiguration::class.java,
                SchedulerAutoConfiguration::class.java,
            ),
        )
        .withBean(Clock::class.java, { ControlledClock() })

    @Test
    fun `registers the scheduler by default, and none when disabled`() {
        // When & Then
        runner.run { context -> context.containsBean("recurringScheduler") shouldBe true }
        runner.withPropertyValues("starters.scheduler.enabled=false").run { context ->
            context.containsBean("recurringScheduler") shouldBe false
        }
    }

    @Test
    fun `refuses at startup a task with both a cron and a fixed delay`() {
        // Given
        val withBoth = runner.withBean(BothSchedules::class.java)

        withBoth.run { context ->
            // When & Then
            val failure = generateSequence(context.startupFailure.shouldNotBeNull()) { it.cause }.last()
            failure.message shouldContain "give either a cron or a fixedDelay"
        }
    }

    @Test
    fun `refuses at startup a task whose delay is no ISO-8601 duration`() {
        // Given
        val withBadDelay = runner.withBean(BadDelay::class.java)

        withBadDelay.run { context ->
            // When & Then
            val failure = generateSequence(context.startupFailure.shouldNotBeNull()) { it.cause }
            failure.mapNotNull { it.message }.joinToString() shouldContain
                "Recurring task bad: 5 minutes is no cron or delay"
        }
    }

    internal class BadDelay {
        @Recurring(name = "bad", fixedDelay = "5 minutes")
        fun run() = Unit
    }

    internal class BothSchedules {
        @Recurring(name = "both", cron = "0 0 3 * * *", fixedDelay = "PT5M")
        fun run() = Unit
    }
}
