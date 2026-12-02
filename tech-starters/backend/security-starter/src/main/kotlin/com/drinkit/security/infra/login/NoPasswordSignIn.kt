package com.drinkit.security.infra.login

import org.springframework.security.authentication.AuthenticationProvider
import org.springframework.security.core.Authentication

/**
 * Its presence alone keeps Spring Boot from creating a user with a generated password: no sign-in has one here.
 *
 * OWASP: ASVS 5.0 V6.3.2 (no default account).
 */
internal class NoPasswordSignIn : AuthenticationProvider {

    override fun authenticate(authentication: Authentication): Authentication? = null

    override fun supports(authentication: Class<*>) = false
}
