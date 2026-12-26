package com.drinkit.common

import com.drinkit.common.Constants.COUNTRY_CODE_LENGTH
import com.drinkit.common.Constants.MAX_LATITUDE
import com.drinkit.common.Constants.MAX_LONGITUDE
import com.drinkit.common.Constants.MAX_PLACE_NAME_LENGTH
import com.drinkit.common.Constants.MIN_LATITUDE
import com.drinkit.common.Constants.MIN_LONGITUDE
import com.drinkit.kotlin.addUnless
import com.drinkit.kotlin.isBetween
import java.math.BigDecimal

data class Point(val latitude: BigDecimal, val longitude: BigDecimal) {
    init {
        require(
            latitude.isBetween(MIN_LATITUDE, MAX_LATITUDE) &&
                longitude.isBetween(MIN_LONGITUDE, MAX_LONGITUDE),
        ) {
            "Invalid latitude or longitude. Given values: lat=$latitude, lon=$longitude"
        }
    }
}

data class Country(val code: String, val name: String) {
    init {
        require(code.length == COUNTRY_CODE_LENGTH) {
            "Country code must have $COUNTRY_CODE_LENGTH characters. Given value: $code $name"
        }
    }

    fun validate() = placeNameErrors("Country", name)
}

data class CityLocation(val city: String, val country: Country, val point: Point) {
    fun validate() = placeNameErrors("City", city) + country.validate()
}

data class FullLocation(val street: String, val city: String, val country: Country, val point: Point?) {
    fun validate() = placeNameErrors("City", city) + country.validate()
}

private fun placeNameErrors(place: String, name: String) = buildList {
    addUnless(name.length <= MAX_PLACE_NAME_LENGTH, "$place name should have at most $MAX_PLACE_NAME_LENGTH characters")
}
