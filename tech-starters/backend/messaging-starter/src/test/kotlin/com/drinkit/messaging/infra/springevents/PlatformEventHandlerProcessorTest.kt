package com.drinkit.messaging.infra.springevents

import com.drinkit.messaging.PlatformEventHandler
import com.drinkit.messaging.PlatformEventPublisher
import com.drinkit.messaging.infra.MessagingAutoConfiguration
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import io.kotest.matchers.shouldNotBe
import io.kotest.matchers.string.shouldContain
import io.micrometer.observation.Observation
import io.micrometer.observation.ObservationHandler
import io.micrometer.observation.ObservationRegistry
import org.junit.jupiter.api.Nested
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.getBean
import org.springframework.boot.autoconfigure.AutoConfigurations
import org.springframework.boot.test.context.runner.ApplicationContextRunner
import java.util.concurrent.CompletableFuture
import java.util.concurrent.TimeUnit

internal class PlatformEventHandlerProcessorTest {

    private val runner = ApplicationContextRunner()
        .withConfiguration(AutoConfigurations.of(MessagingAutoConfiguration::class.java))

    @Test
    fun `a published event reaches its handler, off the publishing thread`() {
        runner.withBean(RecordingHandler::class.java)
            .run { context ->
                // When
                context.getBean<PlatformEventPublisher>().publish(SomethingHappened(1))

                // Then
                val handler = context.getBean<RecordingHandler>()
                handler.received.get(5, TimeUnit.SECONDS) shouldBe SomethingHappened(1)
                handler.thread.get(5, TimeUnit.SECONDS) shouldNotBe Thread.currentThread()
            }
    }

    @Nested
    inner class `Tracing a handler` {

        // Without a handler, a registry is a no-op that starts no observation
        private val registry = ObservationRegistry.create()
            .apply { observationConfig().observationHandler(ObservationHandler<Observation.Context> { true }) }

        private val tracedRunner = runner.withBean(ObservationRegistry::class.java, { registry })
            .withBean(RecordingHandler::class.java, { RecordingHandler(registry) })

        @Test
        fun `each call of a handler is an observation tagged with the handler's name`() {
            tracedRunner.run { context ->
                // When
                context.getBean<PlatformEventPublisher>().publish(SomethingHappened(1))

                // Then
                val observation = context.getBean<RecordingHandler>().observation.get(5, TimeUnit.SECONDS)
                observation.shouldNotBeNull().context.name shouldBe "platform.event.handler"
                observation.context.getLowCardinalityKeyValue("handler")?.value shouldBe "recording.handler.queue"
            }
        }

        @Test
        fun `a handler continues the trace of the code that published its event`() {
            tracedRunner.run { context ->
                // Given
                val request = Observation.start("http.server.requests", registry)

                // When
                request.openScope().use { context.getBean<PlatformEventPublisher>().publish(SomethingHappened(1)) }
                request.stop()

                // Then
                val observation = context.getBean<RecordingHandler>().observation.get(5, TimeUnit.SECONDS)
                observation.shouldNotBeNull().context.parentObservation shouldBe request
            }
        }
    }

    @Test
    fun `refuses a handler whose parameter is not a platform event`() {
        runner.withBean(NotAnEventHandler::class.java)
            .run { context ->
                context.startupFailure.shouldNotBeNull().stackTraceToString() shouldContain
                    "Handler not.an.event.queue: its only parameter must be a platform event"
            }
    }

    @Test
    fun `refuses two handlers with the same name`() {
        runner.withBean(RecordingHandler::class.java)
            .withBean(SameNameHandler::class.java)
            .run { context ->
                context.startupFailure.shouldNotBeNull().stackTraceToString() shouldContain
                    "Two handlers are named recording.handler.queue"
            }
    }

    @Test
    fun `refuses a handler that breaks the rules of its annotation`() {
        runner.withBean(NoAttemptHandler::class.java)
            .run { context ->
                context.startupFailure.shouldNotBeNull().stackTraceToString() shouldContain
                    "Handler no.attempt.queue: maxAttempts must be at least 1"
            }
    }

    @Test
    fun `refuses an idempotent handler without the idempotency starter`() {
        runner.withBean(IdempotentHandler::class.java)
            .run { context ->
                context.startupFailure.shouldNotBeNull().stackTraceToString() shouldContain
                    "Handler idempotent.handler.queue is idempotent: it needs the Idempotency of idempotency-starter"
            }
    }

    internal class IdempotentHandler {

        @PlatformEventHandler(name = "idempotent.handler.queue", idempotent = true)
        fun handle(event: SomethingHappened) = event.id
    }

    internal class RecordingHandler(private val registry: ObservationRegistry = ObservationRegistry.NOOP) {
        val received = CompletableFuture<SomethingHappened>()
        val thread = CompletableFuture<Thread>()
        val observation = CompletableFuture<Observation?>()

        @PlatformEventHandler(name = "recording.handler.queue")
        fun handle(event: SomethingHappened) {
            thread.complete(Thread.currentThread())
            observation.complete(registry.currentObservation)
            received.complete(event)
        }
    }

    internal class SameNameHandler {

        @PlatformEventHandler(name = "recording.handler.queue")
        fun handle(event: SomethingElseHappened) = event.id
    }

    internal class NoAttemptHandler {

        @PlatformEventHandler(name = "no.attempt.queue", maxAttempts = 0)
        fun handle(event: SomethingHappened) = event.id
    }

    internal class NotAnEventHandler {

        @PlatformEventHandler(name = "not.an.event.queue")
        fun handle(notAnEvent: String) = notAnEvent.length
    }
}
