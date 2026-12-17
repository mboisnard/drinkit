package com.drinkit.user

import com.drinkit.i18n.FixedCurrentLocale
import com.drinkit.security.InMemoryCurrentUser
import com.drinkit.security.InMemoryUserAccounts
import com.drinkit.security.Passkeys
import com.drinkit.security.SpyAccountErasure
import com.drinkit.security.UserAccount
import com.drinkit.user.core.Email
import com.drinkit.user.core.Preferences
import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.collections.shouldBeEmpty
import io.kotest.matchers.collections.shouldContainExactly
import io.kotest.matchers.nulls.shouldBeNull
import io.kotest.matchers.shouldBe
import io.kotest.matchers.types.shouldBeInstanceOf
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.support.DefaultListableBeanFactory
import org.springframework.http.HttpStatus
import org.springframework.web.server.ResponseStatusException
import java.util.Locale

internal class UserControllerTest {

    private val userFixtures = UserFixtures()
    private val accounts = InMemoryUserAccounts()
    private val currentUser = InMemoryCurrentUser(accounts)
    private val accountErasure = SpyAccountErasure()

    private val controller = UserController(
        users = userFixtures.users,
        changePreferences = userFixtures.changePreferences,
        currentUser = currentUser,
        currentLocale = FixedCurrentLocale(),
        passkeys = DefaultListableBeanFactory().getBeanProvider(Passkeys::class.java),
        deleteUser = userFixtures.deleteUser,
        accountErasure = accountErasure,
    )

    @Test
    fun `deletes the account of the caller and signs it out on every device`() {
        // Given
        val user = aNewUser()
        signIn(user.value)

        // When
        val response = controller.deleteConnectedUser()

        // Then
        response.statusCode shouldBe HttpStatus.NO_CONTENT
        userFixtures.users.findEnabledBy(user).shouldBeNull()
        accountErasure.erased shouldContainExactly listOf(user.value)
    }

    @Test
    fun `signs no one out when there is no account to delete`() {
        // Given
        signIn(userFixtures.givenAUserId.value)

        // When
        val refusal = shouldThrow<ResponseStatusException> { controller.deleteConnectedUser() }

        // Then
        refusal.statusCode shouldBe HttpStatus.NOT_FOUND
        accountErasure.erased.shouldBeEmpty()
    }

    private fun aNewUser() = userFixtures.createNewUser
        .invoke(
            CreateNewUserCommand(
                userFixtures.givenAnUnloggedAuthor,
                Email("ada@drinkit.test"),
                Preferences(Locale.FRENCH),
            ),
        )
        .shouldBeInstanceOf<CreateNewUser.Result.UserCreated>().user.id

    private fun signIn(userId: String) {
        accounts.save(UserAccount(userId, "ada@drinkit.test", setOf("ROLE_USER")))
        currentUser.signIn(userId)
    }
}
