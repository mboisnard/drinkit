package com.drinkit.security.infra.session

import com.drinkit.security.Sessions
import io.kotest.matchers.collections.shouldBeEmpty
import io.kotest.matchers.collections.shouldContainExactly
import io.kotest.matchers.collections.shouldHaveSize
import io.kotest.matchers.nulls.shouldBeNull
import org.junit.jupiter.api.Test
import org.springframework.security.web.webauthn.api.Bytes
import org.springframework.security.web.webauthn.api.ImmutableCredentialRecord
import org.springframework.security.web.webauthn.api.ImmutablePublicKeyCredentialUserEntity
import org.springframework.security.web.webauthn.management.MapPublicKeyCredentialUserEntityRepository
import org.springframework.security.web.webauthn.management.MapUserCredentialRepository

internal class SignInsErasureTest {

    private val revoked = mutableListOf<String>()
    private val sessions = object : Sessions {
        override fun revokeAll(userId: String) {
            revoked += userId
        }
    }
    private val userEntities = MapPublicKeyCredentialUserEntityRepository()
    private val userCredentials = MapUserCredentialRepository()

    private val erasure = SignInsErasure(sessions, userEntities, userCredentials)

    @Test
    fun `revokes the sessions and forgets the passkeys of a user, and nothing of another user`() {
        // Given
        val ada = aPasskeyOf("ada")
        val grace = aPasskeyOf("grace")

        // When
        erasure.erase("ada")

        // Then
        revoked shouldContainExactly listOf("ada")
        userEntities.findByUsername("ada").shouldBeNull()
        userCredentials.findByUserId(ada).shouldBeEmpty()
        userCredentials.findByUserId(grace) shouldHaveSize 1
    }

    private fun aPasskeyOf(login: String): Bytes {
        val user = ImmutablePublicKeyCredentialUserEntity.builder().name(login).id(Bytes.random()).build()
        userEntities.save(user)
        val passkey = ImmutableCredentialRecord.builder().credentialId(Bytes.random()).userEntityUserId(user.id)
        userCredentials.save(passkey.build())
        return user.id
    }
}
