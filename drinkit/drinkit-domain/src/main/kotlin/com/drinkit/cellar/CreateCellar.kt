package com.drinkit.cellar

import com.drinkit.cellar.core.Cellar
import com.drinkit.cellar.core.CellarId
import com.drinkit.cellar.core.CellarName
import com.drinkit.cellar.core.CellarRooms
import com.drinkit.cellar.spi.Cellars
import com.drinkit.common.CityLocation
import com.drinkit.documentation.clean.architecture.Usecase
import com.drinkit.documentation.cqrs.Command
import com.drinkit.user.core.UserId
import io.github.oshai.kotlinlogging.KotlinLogging
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Command
data class CreateCellarCommand(val name: CellarName, val location: CityLocation, val ownerId: UserId)

@Service
@Usecase
class CreateCellar(private val cellars: Cellars) {
    sealed interface Result {
        data class CellarCreated(val cellarId: CellarId) : Result
        object InvalidCellar : Result
    }

    private val logger = KotlinLogging.logger { }

    @Transactional
    fun invoke(command: CreateCellarCommand): Result {
        val validationErrors = command.name.validate() + command.location.validate()
        if (validationErrors.isNotEmpty()) return Result.InvalidCellar

        val cellarId = CellarId.create()
        logger.debug { "Creating cellar with id $cellarId from command $command" }

        val cellar = with(command) {
            Cellar(
                id = cellarId,
                name = name,
                location = location,
                rooms = CellarRooms.EMPTY,
                owner = ownerId,
            )
        }

        return Result.CellarCreated(checkNotNull(cellars.create(cellar)) { "Cellar $cellarId already exists" })
    }
}
