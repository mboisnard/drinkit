package com.drinkit.cellar

import com.drinkit.cellar.CreateCellar.Result.InvalidCellar
import com.drinkit.cellar.core.CellarName
import com.drinkit.cellar.spi.InMemoryCellars
import com.drinkit.common.CityLocation
import com.drinkit.common.Country
import com.drinkit.common.Point
import com.drinkit.user.core.UserId
import io.kotest.matchers.sequences.shouldBeEmpty
import io.kotest.matchers.shouldBe
import org.junit.jupiter.params.ParameterizedTest
import org.junit.jupiter.params.provider.CsvSource

internal class CreateCellarTest {

    private val cellars = InMemoryCellars()
    private val createCellar = CreateCellar(cellars)

    @ParameterizedTest
    @CsvSource("' ', 5", "Cave du sous-sol, 201")
    fun `refuses a cellar whose name or city breaks its rules, and stores nothing`(name: String, cityLength: Int) {
        // Given
        val owner = UserId.create()
        val location = CityLocation(
            "a".repeat(cityLength),
            Country("FR", "France"),
            Point("45.76".toBigDecimal(), "4.83".toBigDecimal()),
        )

        // When
        val result = createCellar.invoke(CreateCellarCommand(CellarName(name), location, owner))

        // Then
        result shouldBe InvalidCellar
        cellars.findAllByOwnerId(owner).shouldBeEmpty()
    }
}
