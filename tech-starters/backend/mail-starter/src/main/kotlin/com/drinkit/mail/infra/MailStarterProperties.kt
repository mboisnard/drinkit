package com.drinkit.mail.infra

import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties(prefix = "starters.mail")
internal data class MailStarterProperties(val templates: Templates = Templates()) {

    data class Templates(val location: String = "classpath:mail/")
}
