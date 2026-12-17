package com.drinkit.user

import com.drinkit.cellar.spi.Cellars
import com.drinkit.common.Constants.DELETED_ACCOUNT_RETENTION
import com.drinkit.scheduler.Recurring
import com.drinkit.user.spi.UserEvents
import io.github.oshai.kotlinlogging.KotlinLogging
import org.springframework.stereotype.Component
import org.springframework.transaction.annotation.Transactional
import java.time.Clock
import java.time.OffsetDateTime

@Component
internal class DeletedUsersErasure(
    private val userEvents: UserEvents,
    private val cellars: Cellars,
    private val clock: Clock,
) {

    private val logger = KotlinLogging.logger {}

    @Transactional
    @Recurring(
        name = "erase-deleted-users",
        cron = "0 0 4 * * *",
        description = "Erases the accounts deleted over 30 days ago with their cellars, signed out at their deletion",
    )
    fun run() {
        userEvents.findDeletedBefore(OffsetDateTime.now(clock) - DELETED_ACCOUNT_RETENTION).forEach { userId ->
            cellars.deleteAllOf(userId)
            userEvents.erase(userId)

            logger.info { "User $userId has been erased" }
        }
    }
}
