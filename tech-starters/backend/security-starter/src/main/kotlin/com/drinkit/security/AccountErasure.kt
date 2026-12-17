package com.drinkit.security

import com.drinkit.documentation.tech.starter.TechStarterTool

/** Forgets every way a user signs in, their sessions, remembered logins and passkeys, when an account is erased. */
@TechStarterTool
interface AccountErasure {

    fun erase(userId: String)
}
