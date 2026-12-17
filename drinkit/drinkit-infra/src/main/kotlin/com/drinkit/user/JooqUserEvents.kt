package com.drinkit.user

import com.drinkit.event.sourcing.transaction.DuplicateSequenceException
import com.drinkit.generated.jooq.keys.USER_EVENT_PKEY
import com.drinkit.generated.jooq.tables.references.USER
import com.drinkit.generated.jooq.tables.references.USER_EVENT
import com.drinkit.postgresql.JSONBToJacksonConverter
import com.drinkit.postgresql.JooqRepository
import com.drinkit.postgresql.fetchSequence
import com.drinkit.postgresql.violates
import com.drinkit.user.core.Author
import com.drinkit.user.core.Initialized
import com.drinkit.user.core.User
import com.drinkit.user.core.UserEvent
import com.drinkit.user.core.UserHistory
import com.drinkit.user.core.UserId
import com.drinkit.user.core.UserStatus
import com.drinkit.user.spi.UserEvents
import com.drinkit.user.spi.Users
import org.jooq.DSLContext
import org.jooq.impl.DSL.max
import org.springframework.dao.DataAccessException
import tools.jackson.databind.json.JsonMapper
import java.time.OffsetDateTime

@JooqRepository
internal class JooqUserEvents(
    private val dsl: DSLContext,
    private val jsonMapper: JsonMapper,
    private val users: Users,
) : UserEvents {

    private val authorConverter = JSONBToJacksonConverter(Author::class.java, jsonMapper)

    override fun findAllBy(userId: UserId): UserHistory? = dsl.selectFrom(USER_EVENT)
        .where(USER_EVENT.USER_ID.eq(userId.value))
        .orderBy(USER_EVENT.SEQUENCE_ID.asc())
        .fetchSequence { it.toEvent(jsonMapper) }
        .toList()
        .takeIf { it.isNotEmpty() }
        ?.let { UserHistory.from<UserEvent, Initialized>(it) }

    override fun save(event: UserEvent): User {
        val (eventName, payload) = event.toEventNameWithPayload(jsonMapper)

        try {
            dsl.insertInto(USER_EVENT)
                .set(USER_EVENT.USER_ID, event.userId.value)
                .set(USER_EVENT.SEQUENCE_ID, event.sequenceId.value)
                .set(USER_EVENT.EVENT_NAME, eventName.name)
                .set(USER_EVENT.DATE, event.date)
                .set(USER_EVENT.AUTHOR, authorConverter.to(event.author))
                .set(USER_EVENT.PAYLOAD, payload)
                .execute()
        } catch (ex: DataAccessException) {
            if (ex.violates(USER_EVENT_PKEY.name)) {
                throw DuplicateSequenceException("${event.sequenceId} already exists for ${event.userId}", ex)
            }

            throw ex
        }

        val history = checkNotNull(findAllBy(event.userId)) {
            "No event of ${event.userId} after saving its event ${event.sequenceId}"
        }

        return users.saveOrUpdate(User.from(history))
    }

    // The projection says whether the user is still deleted, its last DELETED event since when
    override fun findDeletedBefore(date: OffsetDateTime): Sequence<UserId> = dsl.select(USER_EVENT.USER_ID)
        .from(USER_EVENT)
        .join(USER).on(USER.ID.eq(USER_EVENT.USER_ID))
        .where(USER.STATUS.eq(UserStatus.DELETED.name), USER_EVENT.EVENT_NAME.eq(UserEventPayloadType.DELETED.name))
        .groupBy(USER_EVENT.USER_ID)
        .having(max(USER_EVENT.DATE).lt(date))
        .fetchSequence { it.value1() }
        .filterNotNull()
        .map(::UserId)

    override fun erase(userId: UserId) {
        dsl.deleteFrom(USER_EVENT).where(USER_EVENT.USER_ID.eq(userId.value)).execute()
        users.delete(userId)
    }
}
