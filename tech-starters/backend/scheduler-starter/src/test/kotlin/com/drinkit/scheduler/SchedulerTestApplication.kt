package com.drinkit.scheduler

import com.drinkit.security.InMemoryUserAccounts
import com.drinkit.security.SpySignInCodeSender
import org.awaitility.Awaitility.await
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.builder.SpringApplicationBuilder
import org.springframework.context.ConfigurableApplicationContext
import org.springframework.context.annotation.Bean
import java.time.Clock
import java.time.Duration
import java.time.Instant
import java.time.ZoneId
import java.time.ZoneOffset.UTC
import java.util.concurrent.atomic.AtomicInteger

@SpringBootApplication
internal class SchedulerTestApplication {

    @Bean
    fun userAccounts() = InMemoryUserAccounts()

    @Bean
    fun signInCodeSender() = SpySignInCodeSender()
}

internal class Purges {

    val runs = AtomicInteger()
    val reports = AtomicInteger()

    val failuresLeft = AtomicInteger()

    @Recurring(name = "purge-test-rows", fixedDelay = "PT1H", description = "Forgets the test rows")
    fun purge() {
        runs.incrementAndGet()
        check(failuresLeft.getAndDecrement() <= 0) { "Database unreachable" }
    }

    @Recurring(name = "nightly-report", cron = "\${test.report.cron:0 0 3 * * *}", description = "Writes a report")
    fun report() {
        reports.incrementAndGet()
    }
}

internal fun startInstance(
    clock: MovingClock,
    purges: Purges,
    vararg properties: String,
): ConfigurableApplicationContext = SpringApplicationBuilder(SchedulerTestApplication::class.java)
    .properties(
        "starters.scheduler.polling-interval=PT0.1S",
        "server.port=0",
        "starters.security.passkey.enabled=false",
        *properties,
    )
    .initializers({ context ->
        context.beanFactory.registerSingleton("clock", clock)
        context.beanFactory.registerSingleton("purges", purges)
    })
    .run()

// db-scheduler waits between two polls on its clock, which a fixed clock would stall
internal class MovingClock(instant: Instant) : Clock() {

    @Volatile
    private var offset = Duration.between(Instant.now(), instant)

    fun add(duration: Duration) {
        offset += duration
    }

    override fun instant(): Instant = Instant.now() + offset
    override fun getZone(): ZoneId = UTC
    override fun withZone(zone: ZoneId): Clock = throw UnsupportedOperationException()
}

internal fun clockAt(instant: String) = MovingClock(Instant.parse(instant))

internal fun eventually(assertion: () -> Unit) {
    await().atMost(Duration.ofSeconds(10)).untilAsserted(assertion)
}

internal fun staysSo(assertion: () -> Unit) {
    await().during(Duration.ofMillis(500)).atMost(Duration.ofSeconds(10)).untilAsserted(assertion)
}
