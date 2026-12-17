package com.drinkit.user.spi

import com.drinkit.user.core.User
import com.drinkit.user.core.UserEvent
import com.drinkit.user.core.UserHistory
import com.drinkit.user.core.UserId
import java.time.OffsetDateTime

interface UserEvents {

    fun findAllBy(userId: UserId): UserHistory?

    fun save(event: UserEvent): User

    fun findDeletedBefore(date: OffsetDateTime): Sequence<UserId>

    fun erase(userId: UserId)
}
