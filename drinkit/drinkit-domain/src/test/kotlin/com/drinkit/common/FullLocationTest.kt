package com.drinkit.common

import io.kotest.matchers.collections.shouldHaveSize
import org.junit.jupiter.api.Test

internal class FullLocationTest {

    private val tooLong = "a".repeat(201)
    private val point = Point("48.85".toBigDecimal(), "2.35".toBigDecimal())

    @Test
    fun `the name of a city and of its country have at most 200 characters`() {
        // Given
        val country = Country("FR", tooLong)

        // When
        val cityErrors = CityLocation(tooLong, country, point).validate()
        val addressErrors = FullLocation("1 rue de la Paix", tooLong, country, point).validate()

        // Then
        cityErrors shouldHaveSize 2
        addressErrors shouldHaveSize 2
    }
}
