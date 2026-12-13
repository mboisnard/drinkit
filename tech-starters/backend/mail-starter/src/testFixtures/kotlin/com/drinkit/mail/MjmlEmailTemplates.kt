package com.drinkit.mail

import com.drinkit.mail.infra.MjmlEmailTemplates

/** The starter's [EmailTemplates], read from [location], so that a test renders the templates of its application. */
fun mjmlEmailTemplates(location: String = "classpath:mail/"): EmailTemplates = MjmlEmailTemplates(location)
