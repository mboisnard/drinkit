package com.drinkit.user

import com.drinkit.api.generated.api.UserApi
import com.drinkit.api.generated.model.ChangeLocaleRequest
import com.drinkit.api.generated.model.ConnectedUserInformation
import com.drinkit.api.generated.model.Passkey
import com.drinkit.api.generated.model.Role
import com.drinkit.i18n.CurrentLocale
import com.drinkit.security.AccountErasure
import com.drinkit.security.CurrentUser
import com.drinkit.security.Passkeys
import com.drinkit.user.core.ChooseLanguage
import com.drinkit.user.core.User
import com.drinkit.user.spi.Users
import org.springframework.beans.factory.ObjectProvider
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.server.ResponseStatusException
import java.time.ZoneOffset
import java.util.Locale

@RestController
internal class UserController(
    private val users: Users,
    private val changePreferences: ChangePreferences,
    private val currentUser: CurrentUser,
    private val currentLocale: CurrentLocale,
    private val passkeys: ObjectProvider<Passkeys>,
    private val deleteUser: DeleteUser,
    private val accountErasure: AccountErasure,
) : UserApi {

    @Transactional(readOnly = true)
    override fun getConnectedUserInfo(): ResponseEntity<ConnectedUserInformation> {
        val user = users.findEnabledBy(currentUser.get().userId)
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND)

        return ResponseEntity.ok(user.toInformation())
    }

    @Transactional
    override fun changeLocale(changeLocaleRequest: ChangeLocaleRequest): ResponseEntity<Unit> {
        val connectedUser = currentUser.get()
        val language = Locale.of(changeLocaleRequest.locale.value)
        val command = ChangePreferencesCommand(author = connectedUser.author, change = ChooseLanguage(language))

        val refusal = when (changePreferences.invoke(connectedUser.userId, command)) {
            ChangePreferences.Result.Success -> {
                currentLocale.keepForTheSession(language)
                return ResponseEntity.noContent().build()
            }

            ChangePreferences.Result.Forbidden -> HttpStatus.FORBIDDEN

            ChangePreferences.Result.UserNotFound -> HttpStatus.NOT_FOUND
        }

        throw ResponseStatusException(refusal)
    }

    @Transactional
    override fun deleteConnectedUser(): ResponseEntity<Unit> {
        val connectedUser = currentUser.get()

        val refusal = when (deleteUser.invoke(connectedUser.userId, DeleteUserCommand(author = connectedUser.author))) {
            // Signed out at once on every device, rather than at the end of the sessions, up to 8 hours later
            DeleteUser.Result.Success -> {
                accountErasure.erase(connectedUser.id)
                return ResponseEntity.noContent().build()
            }

            DeleteUser.Result.Forbidden -> HttpStatus.FORBIDDEN

            DeleteUser.Result.UserNotFound -> HttpStatus.NOT_FOUND
        }

        throw ResponseStatusException(refusal)
    }

    // No Passkeys bean while the security starter's passkeys are off: the user then has none to list
    @Transactional(readOnly = true)
    override fun listPasskeys(): ResponseEntity<List<Passkey>> {
        val listed = passkeys.ifAvailable?.ofCurrentUser().orEmpty()

        return ResponseEntity.ok(
            listed.map {
                Passkey(
                    it.id,
                    it.label,
                    it.created.atOffset(ZoneOffset.UTC),
                    it.lastUsed.atOffset(ZoneOffset.UTC),
                )
            },
        )
    }

    private fun User.toInformation() = ConnectedUserInformation(
        roles = roles.values.map { Role.forValue(it.name) },
        locale = preferences.language.language,
        firstname = profile?.firstName?.value,
        lastname = profile?.lastName?.value,
        birthdate = profile?.birthDate?.value,
    )
}
