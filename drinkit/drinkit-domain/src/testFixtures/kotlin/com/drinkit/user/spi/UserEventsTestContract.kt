package com.drinkit.user.spi

import com.drinkit.event.sourcing.transaction.DuplicateSequenceException
import com.drinkit.user.ChangePreferencesCommand
import com.drinkit.user.DeleteUserCommand
import com.drinkit.user.ReactivateUserCommand
import com.drinkit.user.UserFixtures
import com.drinkit.user.core.Author
import com.drinkit.user.core.BirthDate
import com.drinkit.user.core.ChooseLanguage
import com.drinkit.user.core.FirstName
import com.drinkit.user.core.LastName
import com.drinkit.user.core.Preferences
import com.drinkit.user.core.ProfileCompleted
import com.drinkit.user.core.ProfileInformation
import com.drinkit.user.core.PromotedAsAdmin
import com.drinkit.user.core.UserHistory
import com.drinkit.user.core.UserId
import com.drinkit.user.withDeleted
import com.drinkit.user.withPreferencesChanged
import com.drinkit.user.withReactivated
import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.collections.shouldContainExactly
import io.kotest.matchers.nulls.shouldBeNull
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.should
import io.kotest.matchers.shouldBe
import io.kotest.matchers.string.shouldNotContain
import org.junit.jupiter.api.Test
import java.time.LocalDate
import java.util.Locale

abstract class UserEventsTestContract {

    abstract fun fetchUsers(): Users
    abstract fun fetchUserEvents(users: Users): UserEvents

    private val userFixtures = UserFixtures()
    private val users: Users by lazy { fetchUsers() }
    private val userEvents: UserEvents by lazy { fetchUserEvents(users) }

    @Test
    fun `should save a user history starting by an initialized event`() {
        // Given
        val userInitialized = userFixtures.givenAUserHistory().initEvent

        // When
        userEvents.save(userInitialized)

        // Then
        userEvents.findAllBy(userInitialized.userId).shouldNotBeNull() shouldBe UserHistory(userInitialized)

        val savedUser = users.findEnabledBy(userInitialized.userId)
        savedUser.shouldNotBeNull() should {
            it.email shouldBe userInitialized.email
            it.roles shouldBe userInitialized.roles
        }
    }

    @Test
    fun `finds the users deleted before a date, and no user deleted after it, reactivated or active`() {
        // Given
        val longDeleted = savedHistory(deletedDaysAgo = 2)
        savedHistory(deletedDaysAgo = 0)
        savedHistory(deletedDaysAgo = 2, reactivated = true)
        savedHistory(deletedDaysAgo = null)

        // When
        val deleted = userEvents.findDeletedBefore(userFixtures.givenANewDate.minusDays(1))

        // Then
        deleted.toList() shouldContainExactly listOf(longDeleted)
    }

    @Test
    fun `erases the users deleted before a date while reading them`() {
        // Given
        val deleted = listOf(savedHistory(deletedDaysAgo = 2), savedHistory(deletedDaysAgo = 3))

        // When
        userEvents.findDeletedBefore(userFixtures.givenANewDate.minusDays(1)).forEach { userEvents.erase(it) }

        // Then
        deleted.forEach { userEvents.findAllBy(it).shouldBeNull() }
    }

    @Test
    fun `erases the whole history of a user and its projection, and only theirs`() {
        // Given
        val erased = savedHistory(deletedDaysAgo = null)
        val kept = savedHistory(deletedDaysAgo = null)

        // When
        userEvents.erase(erased)

        // Then
        userEvents.findAllBy(erased).shouldBeNull()
        users.findEnabledBy(erased).shouldBeNull()
        userEvents.findAllBy(kept).shouldNotBeNull()
        users.findEnabledBy(kept).shouldNotBeNull()
    }

    private fun savedHistory(deletedDaysAgo: Long?, reactivated: Boolean = false): UserId {
        val history = userFixtures.givenAUserHistory(userId = UserId.create())
        val author = Author.Connected(history.initEvent.userId)
        val deleted = deletedDaysAgo?.let {
            history.withDeleted(DeleteUserCommand(author), date = userFixtures.givenANewDate.minusDays(it))
        } ?: history
        val final = if (reactivated) {
            deleted.withReactivated(ReactivateUserCommand(author), date = userFixtures.givenANewDate)
        } else {
            deleted
        }

        (listOf(final.initEvent) + final.remainingEvents).forEach { userEvents.save(it) }
        return history.initEvent.userId
    }

    @Test
    fun `keeps a deleted then reactivated user enabled`() {
        // Given
        val history = userFixtures.givenAUserHistory()
        val author = Author.Connected(history.initEvent.userId)
        val deleted = history.withDeleted(DeleteUserCommand(author), date = userFixtures.givenANewDate)
        val reactivated = deleted.withReactivated(ReactivateUserCommand(author), date = userFixtures.givenANewDate)

        // When
        (listOf(reactivated.initEvent) + reactivated.remainingEvents).forEach { userEvents.save(it) }

        // Then
        userEvents.findAllBy(history.initEvent.userId) shouldBe reactivated
        users.findEnabledBy(history.initEvent.userId).shouldNotBeNull()
    }

    @Test
    fun `keeps the preferences a user changed`() {
        // Given
        val history = userFixtures.givenAUserHistory()
        val author = Author.Connected(history.initEvent.userId)
        val changed = history.withPreferencesChanged(
            ChangePreferencesCommand(author, ChooseLanguage(Locale.ENGLISH)),
            date = userFixtures.givenANewDate,
        )

        // When
        (listOf(changed.initEvent) + changed.remainingEvents).forEach { userEvents.save(it) }

        // Then
        userEvents.findAllBy(history.initEvent.userId) shouldBe changed
        users.findEnabledBy(history.initEvent.userId).shouldNotBeNull().preferences shouldBe
            Preferences(language = Locale.ENGLISH)
    }

    @Test
    fun `an event at a sequence id already stored is refused`() {
        // Given
        val userInitialized = userFixtures.givenAUserHistory().initEvent
        userEvents.save(userInitialized)

        val promotedAtTheSameSequenceId = PromotedAsAdmin(
            userId = userInitialized.userId,
            date = userFixtures.givenANewDate,
            author = Author.Connected(userInitialized.userId),
            sequenceId = userInitialized.sequenceId,
        )

        // When / Then
        shouldThrow<DuplicateSequenceException> { userEvents.save(promotedAtTheSameSequenceId) }
    }

    @Test
    fun `the refusal of a taken sequence id carries no personal data`() {
        // Given
        val userInitialized = userFixtures.givenAUserHistory().initEvent
        userEvents.save(userInitialized)

        val profileCompletedAtTheSameSequenceId = ProfileCompleted(
            userId = userInitialized.userId,
            date = userFixtures.givenANewDate,
            author = Author.Connected(userInitialized.userId),
            sequenceId = userInitialized.sequenceId,
            profile = ProfileInformation(
                firstName = FirstName("Josephine"),
                lastName = LastName("Marchetti"),
                birthDate = BirthDate(LocalDate.of(1987, 3, 14)),
            ),
        )

        // When
        val refusal = shouldThrow<DuplicateSequenceException> {
            userEvents.save(profileCompletedAtTheSameSequenceId)
        }

        // Then
        refusal.stackTraceToString() should {
            it shouldNotContain "Josephine"
            it shouldNotContain "Marchetti"
            it shouldNotContain "1987-03-14"
        }
    }
}
