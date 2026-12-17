package com.drinkit.user

import com.drinkit.cellar.spi.Cellars
import com.drinkit.common.Constants.DELETED_ACCOUNT_RETENTION
import com.drinkit.scheduler.Recurring
import com.drinkit.security.AccountErasure
import com.drinkit.user.spi.UserEvents
import com.drinkit.user.spi.Users
import io.github.oshai.kotlinlogging.KotlinLogging
import org.springframework.stereotype.Component
import org.springframework.transaction.annotation.Transactional
import java.time.Clock
import java.time.OffsetDateTime

@Component
internal class DeletedUsersErasure(
    private val userEvents: UserEvents,
    private val users: Users,
    private val cellars: Cellars,
    private val accountErasure: AccountErasure,
    private val clock: Clock,
) {

    private val logger = KotlinLogging.logger {}

    @Transactional
    @Recurring(
        name = "erase-deleted-users",
        cron = "0 0 4 * * *",
        description = "Erases the accounts deleted over 30 days ago, with their cellars, sessions and passkeys",
    )
    fun run() {
        userEvents.findDeletedBefore(OffsetDateTime.now(clock) - DELETED_ACCOUNT_RETENTION).forEach { userId ->
            accountErasure.erase(userId.value)
            cellars.deleteAllOf(userId)
            userEvents.erase(userId)
            users.delete(userId)

            logger.info { "User $userId has been erased" }
        }
    }
}
