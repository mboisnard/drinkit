package com.drinkit.scheduler

import com.drinkit.postgresql.JooqIntegrationTest
import com.drinkit.scheduler.generated.jooq.DrinkitStarters
import com.drinkit.scheduler.generated.jooq.tables.references.SCHEDULED_TASK
import com.drinkit.scheduler.generated.jooq.tables.references.SCHEDULED_TASK_RUN
import com.drinkit.security.ConnectedUser
import com.drinkit.security.connectedAs
import com.drinkit.security.generated.jooq.DrinkitSecurity
import io.kotest.matchers.shouldBe
import org.jooq.DSLContext
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.context.ConfigurableApplicationContext
import org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity
import org.springframework.test.web.servlet.get
import org.springframework.test.web.servlet.setup.DefaultMockMvcBuilder
import org.springframework.test.web.servlet.setup.MockMvcBuilders
import org.springframework.web.context.WebApplicationContext
import java.sql.Connection
import java.time.Duration
import java.time.ZoneOffset.UTC

@JooqIntegrationTest(schemas = [DrinkitSecurity::class, DrinkitStarters::class])
internal class RunningRecurringTasksTest {

    private val clock = clockAt("2026-12-17T02:59:30Z")
    private val purges = Purges()

    private lateinit var dsl: DSLContext
    private lateinit var connection: Connection

    @BeforeEach
    fun setup(dsl: DSLContext, connection: Connection) {
        this.dsl = dsl
        this.connection = connection
        dsl.truncate(SCHEDULED_TASK).execute()
        dsl.truncate(SCHEDULED_TASK_RUN).execute()
        connection.commit()
    }

    @Test
    fun `two instances on one database run a task on its fixed delay once per period`() {
        startInstance(clock, purges).use {
            startInstance(clock, purges).use {
                // Given
                staysSo { purges.runs.get() shouldBe 1 }

                // When
                clock.add(Duration.ofHours(1))

                // Then
                staysSo { purges.runs.get() shouldBe 2 }
            }
        }
    }

    @Test
    fun `a task due while every instance was stopped runs once after the start`() {
        // Given
        startInstance(clock, purges).use { eventually { purges.runs.get() shouldBe 1 } }
        clock.add(Duration.ofHours(5))

        // When
        startInstance(clock, purges).use {
            // Then
            staysSo { purges.runs.get() shouldBe 2 }
        }
    }

    @Test
    fun `runs the nightly report then the cleanup of the runs on their cron, read from a property, not before`() {
        // Given
        aRunStartedDaysAgo(31)
        aRunStartedDaysAgo(29)

        startInstance(clock, purges).use {
            staysSo { purges.reports.get() shouldBe 0 }

            // When
            clock.add(Duration.ofMinutes(31))

            // Then
            eventually { purges.reports.get() shouldBe 1 }
            eventually { succeededRunsOf("old-task") shouldBe listOf(true) }
        }
    }

    @Test
    fun `retries a failed run 5 minutes later, and keeps both in the history`() {
        // Given
        purges.failuresLeft.set(1)

        startInstance(clock, purges).use {
            eventually { succeededRunsOf("purge-test-rows") shouldBe listOf(false) }

            // When
            clock.add(Duration.ofMinutes(5))

            // Then
            eventually { succeededRunsOf("purge-test-rows") shouldBe listOf(false, true) }
        }
    }

    @Test
    fun `an admin reads each task with its schedule, its next run and its last runs, a user is refused`() {
        // Given
        purges.failuresLeft.set(1)

        startInstance(clock, purges).use { instance ->
            eventually { purges.runs.get() shouldBe 1 }

            // When
            val asAdmin = get(instance, ConnectedUser("ada", setOf("ROLE_USER", "ROLE_ADMIN")))
            val asUser = get(instance, ConnectedUser("grace", setOf("ROLE_USER")))

            // Then
            asUser.andExpect { status { isForbidden() } }
            asAdmin.andExpect {
                status { isOk() }
                jsonPath("$[?(@.name == 'purge-test-rows')].description") { value("Forgets the test rows") }
                jsonPath("$[?(@.name == 'purge-test-rows')].schedule") { value("PT1H") }
                jsonPath("$[?(@.name == 'purge-test-rows')].consecutiveFailures") { value(1) }
                jsonPath("$[?(@.name == 'purge-test-rows')].runs[0].succeeded") { value(false) }
                jsonPath("$[?(@.name == 'purge-test-rows')].runs[0].error") { value("java.lang.IllegalStateException") }
                jsonPath("$[?(@.name == 'nightly-report')].nextRunAt") { exists() }
            }
        }
    }

    private fun get(instance: ConfigurableApplicationContext, user: ConnectedUser) =
        MockMvcBuilders.webAppContextSetup(instance as WebApplicationContext)
            .apply<DefaultMockMvcBuilder>(springSecurity())
            .build()
            .get("/admin/scheduled-tasks") { with(connectedAs(user)) }

    private fun succeededRunsOf(task: String): List<Boolean?> {
        connection.commit()
        return dsl.select(SCHEDULED_TASK_RUN.SUCCEEDED).from(SCHEDULED_TASK_RUN)
            .where(SCHEDULED_TASK_RUN.TASK_NAME.eq(task))
            .orderBy(SCHEDULED_TASK_RUN.ID)
            .fetch(SCHEDULED_TASK_RUN.SUCCEEDED)
    }

    private fun aRunStartedDaysAgo(days: Long) {
        val startedAt = clock.instant().atOffset(UTC).minusDays(days)
        dsl.insertInto(SCHEDULED_TASK_RUN)
            .set(SCHEDULED_TASK_RUN.TASK_NAME, "old-task")
            .set(SCHEDULED_TASK_RUN.INSTANCE, "host-1")
            .set(SCHEDULED_TASK_RUN.STARTED_AT, startedAt)
            .set(SCHEDULED_TASK_RUN.SUCCEEDED, true)
            .execute()
        connection.commit()
    }
}
