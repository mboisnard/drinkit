package com.drinkit.security

import com.drinkit.documentation.tech.starter.TechStarterTool

/** Forgets every way a user signs in, their sessions, remembered logins and passkeys, once their account is deleted. */
@TechStarterTool
interface AccountErasure {

    fun erase(userId: String)
}
