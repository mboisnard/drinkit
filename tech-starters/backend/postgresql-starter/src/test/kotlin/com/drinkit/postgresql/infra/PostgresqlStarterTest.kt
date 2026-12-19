package com.drinkit.postgresql.infra

import com.drinkit.postgresql.JooqIntegrationTest
import io.kotest.inspectors.forAll
import io.kotest.matchers.collections.shouldContainExactly
import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.shouldBe
import io.kotest.matchers.string.shouldNotContain
import io.micrometer.core.instrument.MeterRegistry
import io.micrometer.observation.Observation
import io.micrometer.observation.ObservationHandler
import io.micrometer.observation.ObservationRegistry
import org.jooq.DSLContext
import org.jooq.SQLDialect
import org.jooq.conf.ExecuteWithoutWhere
import org.jooq.impl.DSL.value
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.getBean
import org.springframework.boot.SpringBootConfiguration
import org.springframework.boot.WebApplicationType
import org.springframework.boot.autoconfigure.EnableAutoConfiguration
import org.springframework.boot.builder.SpringApplicationBuilder
import org.springframework.context.ConfigurableApplicationContext
import javax.sql.DataSource

// A real application, not a context runner: only it reads spring.factories and the auto-configuration imports
@JooqIntegrationTest
internal class PostgresqlStarterTest {

    private val stopped = mutableListOf<Observation.Context>()

    @Test
    fun `gives the application a jOOQ DSLContext on PostgreSQL with the settings of the starter`() {
        application().use { context ->
            // When & Then
            val dsl = context.getBean<DSLContext>()
            dsl.dialect() shouldBe SQLDialect.POSTGRES
            dsl.settings().executeDeleteWithoutWhere shouldBe ExecuteWithoutWhere.THROW
        }
    }

    @Test
    fun `connects with auto-commit off, so that only the transaction of the use case commits`() {
        application().use { context ->
            // When & Then
            context.getBean<DataSource>().connection.use { it.autoCommit } shouldBe false
        }
    }

    @Test
    fun `bounds in time every wait of a session`() {
        application().use { context ->
            // When & Then
            val dataSource = context.getBean<DataSource>()
            dataSource.setting("statement_timeout") shouldBe "30s"
            dataSource.setting("lock_timeout") shouldBe "5s"
            dataSource.setting("idle_in_transaction_session_timeout") shouldBe "1min"
        }
    }

    @Test
    fun `names each session after the application`() {
        application().use { context ->
            // When & Then
            context.getBean<DataSource>().setting("application_name") shouldBe "inventory"
        }
    }

    @Test
    fun `lets the application replace a default of the starter`() {
        application(
            "--spring.datasource.hikari.data-source-properties.options=-c statement_timeout=10s",
        ).use { context ->
            // When & Then
            context.getBean<DataSource>().setting("statement_timeout") shouldBe "10s"
        }
    }

    @Test
    fun `a query is a span of its connection, in the trace of the request that runs it`() {
        application().use { context ->
            // When
            context.inRequest { selectOne().fetch() }

            // Then
            stopped.map { it.name to it.parentObservation?.contextView?.name } shouldContainExactly listOf(
                "jdbc.query" to "jdbc.connection",
                "jdbc.connection" to "http.server.requests",
                "http.server.requests" to null,
            )
        }
    }

    @Test
    fun `the SQL on the span of a query holds none of the values it binds`() {
        application().use { context ->
            // When
            context.inRequest { selectOne().where(value("Margaux").eq("Pauillac")).fetch() }

            // Then
            val query = stopped.single { it.name == "jdbc.query" }
            query.getHighCardinalityKeyValue("db.query.text")?.value shouldBe "select 1 as \"one\" where ? = ?"
        }
    }

    @Test
    fun `times each query once, in the timer of the OpenTelemetry conventions, with no value of the query`() {
        application().use { context ->
            // When
            context.inRequest { selectOne().where(value("Margaux").eq("Pauillac")).fetch() }

            // Then
            val meters = context.getBean<MeterRegistry>().meters.map { it.id }
                .filter { it.name.startsWith("db.") || it.name in OBSERVED_BY_JDBC }
            meters.map { it.name }.toSet() shouldContainExactlyInAnyOrder
                setOf("db.client.operation.duration", "db.client.operation.duration.histogram")
            meters.flatMap { it.tags }.forAll { it.value shouldNotContain "Margaux" }
        }
    }

    private fun application(vararg arguments: String): ConfigurableApplicationContext =
        SpringApplicationBuilder(Application::class.java)
            .web(WebApplicationType.NONE)
            .properties("spring.application.name=inventory")
            .initializers({ it.beanFactory.registerSingleton("recorder", Recorder()) })
            .run(*arguments)

    // Runs the query in an observation that stands for an HTTP request, as the trace of the application would hold it
    private fun ConfigurableApplicationContext.inRequest(query: DSLContext.() -> Unit) {
        stopped.clear()
        val request = Observation.start("http.server.requests", getBean<ObservationRegistry>())
        request.openScope().use { getBean<DSLContext>().query() }
        request.stop()
    }

    private inner class Recorder : ObservationHandler<Observation.Context> {

        override fun supportsContext(context: Observation.Context) = true

        override fun onStop(context: Observation.Context) {
            stopped += context
        }
    }

    private fun DataSource.setting(name: String): String = connection.use { connection ->
        connection.createStatement().use { statement ->
            statement.executeQuery("SHOW $name").use { result ->
                result.next()
                result.getString(1)
            }
        }
    }

    private companion object {
        val OBSERVED_BY_JDBC = setOf("jdbc.connection", "jdbc.query", "jdbc.result-set")
    }

    @SpringBootConfiguration
    @EnableAutoConfiguration
    class Application
}
