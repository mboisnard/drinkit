package com.drinkit.cellar

import com.drinkit.cellar.core.Cellar
import com.drinkit.cellar.core.CellarId
import com.drinkit.cellar.core.CellarName
import com.drinkit.cellar.core.CellarRooms
import com.drinkit.cellar.core.CellarRooms.CellarRoom
import com.drinkit.cellar.spi.Cellars
import com.drinkit.common.CityLocation
import com.drinkit.generated.jooq.tables.records.CellarRecord
import com.drinkit.generated.jooq.tables.references.CELLAR
import com.drinkit.postgresql.JSONBToJacksonConverter
import com.drinkit.postgresql.JooqRepository
import com.drinkit.postgresql.fetchSequence
import com.drinkit.user.core.UserId
import org.jooq.DSLContext
import tools.jackson.databind.json.JsonMapper
import java.time.Clock
import java.time.OffsetDateTime

@JooqRepository
internal class JooqCellars(private val dslContext: DSLContext, private val clock: Clock, jsonMapper: JsonMapper) :
    Cellars {

    private val cityLocationConverter = JSONBToJacksonConverter(CityLocation::class.java, jsonMapper)
    private val cellarRoomsConverter = JSONBToJacksonConverter(Set::class.java, jsonMapper)

    override fun create(cellar: Cellar): CellarId? {
        val query = dslContext.insertInto(CELLAR)
            .set(CELLAR.ID, cellar.id.value)
            .set(CELLAR.NAME, cellar.name.value)
            .set(CELLAR.LOCATION, cityLocationConverter.to(cellar.location))
            .set(CELLAR.ROOMS, cellarRoomsConverter.to(cellar.rooms.allAsString()))
            .set(CELLAR.OWNER_ID, cellar.owner.value)
            .set(CELLAR.MODIFIED, OffsetDateTime.now(clock))
            .onConflict(CELLAR.ID)
            .doNothing()

        val insertedRowCount = query.execute()

        return if (insertedRowCount != 0) cellar.id else null
    }

    override fun delete(cellarId: CellarId): Int {
        val query = dslContext.deleteFrom(CELLAR)
            .where(CELLAR.ID.eq(cellarId.value))
            .limit(1)

        return query.execute()
    }

    override fun deleteAllOf(owner: UserId) {
        dslContext.deleteFrom(CELLAR)
            .where(CELLAR.OWNER_ID.eq(owner.value))
            .execute()
    }

    override fun findById(cellarId: CellarId): Cellar? {
        val query = dslContext.selectFrom(CELLAR)
            .where(CELLAR.ID.eq(cellarId.value))

        return query.fetchOne { it.toCellar() }
    }

    override fun findAllByOwnerId(owner: UserId): Sequence<Cellar> {
        val query = dslContext.selectFrom(CELLAR)
            .where(CELLAR.OWNER_ID.eq(owner.value))

        return query.fetchSequence { it.toCellar() }
    }

    private fun CellarRecord.toCellar(): Cellar = Cellar(
        id = CellarId(id),
        name = CellarName(name),
        location = cityLocationConverter.from(location),
        rooms = CellarRooms(cellarRoomsConverter.from(rooms).map { CellarRoom(it as String) }.toSet()),
        owner = UserId(ownerId),
    )
}
