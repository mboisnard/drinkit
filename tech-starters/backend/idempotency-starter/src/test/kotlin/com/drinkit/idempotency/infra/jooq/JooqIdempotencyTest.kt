package com.drinkit.idempotency.infra.jooq

import com.drinkit.idempotency.Idempotency
import com.drinkit.idempotency.generated.jooq.DrinkitStarters
import com.drinkit.idempotency.generated.jooq.tables.references.IDEMPOTENCY_KEY
import com.drinkit.idempotency.infra.IdempotencyTestContract
import com.drinkit.idempotency.infra.KeyedIdempotency
import com.drinkit.postgresql.JooqIntegrationTest
import io.kotest.matchers.shouldBe
import org.jooq.DSLContext
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import java.time.Duration

@JooqIntegrationTest(schemas = [DrinkitStarters::class])
internal class JooqIdempotencyTest : IdempotencyTestContract() {

    private lateinit var dsl: DSLContext

    @BeforeEach
    fun setup(dsl: DSLContext) {
        this.dsl = dsl
    }

    override fun fetchIdempotency(): Idempotency = KeyedIdempotency(JooqIdempotencyKeys(dsl), clock, properties)

    @Test
    fun `forgets the keys whose retention ended, and keeps the others`() {
        // Given
        val idempotency = KeyedIdempotency(JooqIdempotencyKeys(dsl), clock, properties)
        idempotency.once("welcome-email", "old") {}
        clock.add(properties.retention + Duration.ofMinutes(1))
        idempotency.once("welcome-email", "recent") {}

        // When
        idempotency.forgetExpiredKeys()

        // Then
        dsl.fetchCount(IDEMPOTENCY_KEY) shouldBe 1
    }
}
