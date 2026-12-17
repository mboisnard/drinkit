package com.drinkit.security.infra.session

import com.drinkit.security.AccountErasure
import com.drinkit.security.Sessions
import org.springframework.security.web.webauthn.management.PublicKeyCredentialUserEntityRepository
import org.springframework.security.web.webauthn.management.UserCredentialRepository
import org.springframework.transaction.annotation.Transactional

@Transactional
internal class SignInsErasure(
    private val sessions: Sessions,
    private val userEntities: PublicKeyCredentialUserEntityRepository?,
    private val userCredentials: UserCredentialRepository?,
) : AccountErasure {

    override fun erase(userId: String) {
        sessions.revokeAll(userId)

        val entity = userEntities?.findByUsername(userId) ?: return
        userCredentials?.findByUserId(entity.id)?.forEach { userCredentials.delete(it.credentialId) }
        userEntities.delete(entity.id)
    }
}
