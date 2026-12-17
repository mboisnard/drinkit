package com.drinkit.user.spi

import com.drinkit.event.sourcing.transaction.DuplicateSequenceException
import com.drinkit.user.core.Initialized
import com.drinkit.user.core.User
import com.drinkit.user.core.UserDecision
import com.drinkit.user.core.UserEvent
import com.drinkit.user.core.UserHistory
import com.drinkit.user.core.UserId
import java.time.OffsetDateTime

class InMemoryUserEvents(private val users: Users) : UserEvents {

    private val eventsStore: MutableMap<UserId, UserHistory> = mutableMapOf()

    override fun findAllBy(userId: UserId): UserHistory? = eventsStore[userId]?.let { history ->
        history.copy(remainingEvents = history.remainingEvents.sortedBy { it.sequenceId })
    }

    override fun save(event: UserEvent): User {
        val userId = event.userId
        val storedSequenceIds = eventsStore[userId]?.let { listOf(it.initEvent) + it.remainingEvents }
            ?.map { it.sequenceId }
            .orEmpty()

        if (event.sequenceId in storedSequenceIds) {
            throw DuplicateSequenceException("${event.sequenceId} already exists for $userId", cause = null)
        }

        if (eventsStore[userId] == null && event is Initialized) {
            eventsStore[userId] = UserHistory(event)
        } else {
            eventsStore.computeIfPresent(userId) { _, history ->
                history.add(event)
            }
        }

        val history = checkNotNull(findAllBy(userId)) { "No event of $userId after saving ${event.sequenceId}" }
        val user = User.from(history)

        return users.saveOrUpdate(user)
    }

    // A list read up front, as the cursor of PostgreSQL, so that the caller can erase the users while it reads them
    override fun findDeletedBefore(date: OffsetDateTime): Sequence<UserId> = eventsStore.values.mapNotNull { history ->
        UserDecision.from(history).takeIf { it.deletedAt?.isBefore(date) == true }?.id
    }.asSequence()

    override fun erase(userId: UserId) {
        eventsStore.remove(userId)
        users.delete(userId)
    }

    private fun UserHistory.add(event: UserEvent) = this.copy(
        remainingEvents = this.remainingEvents + event,
    )
}
