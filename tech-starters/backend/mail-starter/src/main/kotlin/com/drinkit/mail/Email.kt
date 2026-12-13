package com.drinkit.mail

import com.drinkit.kotlin.isEmail
import org.springframework.core.io.Resource

data class Email(val sender: Sender, val recipients: Recipients, val subject: Subject, val content: Content)

data class Sender(val value: String) {
    init {
        require(value.isEmail())
    }
}

data class Recipients(val values: Set<Recipient>) {
    init {
        require(values.isNotEmpty())
    }

    fun addresses(): Set<String> = values.map { it.value }.toSet()

    data class Recipient(val value: String) {
        init {
            require(value.isEmail())
        }
    }
}

data class Subject(val value: String)

/** [inline] holds the images that [html] shows by their Content-ID, `<img src="cid:logo.png">` for `logo.png`. */
data class Content(val text: String, val html: String? = null, val inline: Map<String, Resource> = emptyMap())
