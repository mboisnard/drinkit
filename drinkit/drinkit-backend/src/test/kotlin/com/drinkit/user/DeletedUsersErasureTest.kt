package com.drinkit.user

import com.drinkit.cellar.core.Cellar
import com.drinkit.cellar.core.CellarId
import com.drinkit.cellar.core.CellarName
import com.drinkit.cellar.core.CellarRooms
import com.drinkit.cellar.spi.InMemoryCellars
import com.drinkit.common.CityLocation
import com.drinkit.common.Constants.DELETED_ACCOUNT_RETENTION
import com.drinkit.common.Country
import com.drinkit.common.Point
import com.drinkit.security.SpyAccountErasure
import com.drinkit.user.core.Author
import com.drinkit.user.core.Email
import com.drinkit.user.core.Preferences
import com.drinkit.user.core.UserId
import io.kotest.matchers.collections.shouldBeEmpty
import io.kotest.matchers.collections.shouldContainExactly
import io.kotest.matchers.shouldBe
import io.kotest.matchers.types.shouldBeInstanceOf
import org.junit.jupiter.api.Test
import java.time.Duration
import java.util.Locale

internal class DeletedUsersErasureTest {

    private val userFixtures = UserFixtures()
    private val clock = userFixtures.controlledClock.fix()
    private val cellars = InMemoryCellars()
    private val accountErasure = SpyAccountErasure()

    private val task = DeletedUsersErasure(userFixtures.userEvents, userFixtures.users, cellars, accountErasure, clock)

    @Test
    fun `erases the accounts deleted longer ago than the retention with their sign-ins and cellars, and only those`() {
        // Given
        val due = givenADeletedUser("due@drinkit.test")
        cellars.create(aCellarOf(due))
        clock.add(Duration.ofDays(2))
        givenADeletedUser("recent@drinkit.test")
        clock.add(DELETED_ACCOUNT_RETENTION.minusDays(1))

        // When
        task.run()

        // Then
        accountErasure.erased shouldContainExactly listOf(due.value)
        cellars.findAllByOwnerId(due).toList().shouldBeEmpty()
        userFixtures.users.exists(Email("due@drinkit.test")) shouldBe false
        userFixtures.users.exists(Email("recent@drinkit.test")) shouldBe true
    }

    private fun givenADeletedUser(email: String): UserId {
        val user = aNewUser(email)
        userFixtures.deleteUser.invoke(user, DeleteUserCommand(Author.Connected(user)))
        return user
    }

    private fun aCellarOf(owner: UserId) = Cellar(
        id = CellarId.create(),
        name = CellarName("Cave du sous-sol"),
        location = CityLocation("Lyon", Country("FR", "France"), Point("45.76".toBigDecimal(), "4.83".toBigDecimal())),
        rooms = CellarRooms.EMPTY,
        owner = owner,
    )

    private fun aNewUser(email: String): UserId = userFixtures.createNewUser
        .invoke(CreateNewUserCommand(userFixtures.givenAnUnloggedAuthor, Email(email), Preferences(Locale.FRENCH)))
        .shouldBeInstanceOf<CreateNewUser.Result.UserCreated>().user.id
}
