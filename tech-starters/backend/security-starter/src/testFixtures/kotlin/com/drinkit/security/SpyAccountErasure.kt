package com.drinkit.security

class SpyAccountErasure : AccountErasure {

    val erased = mutableListOf<String>()

    override fun erase(userId: String) {
        erased += userId
    }
}
