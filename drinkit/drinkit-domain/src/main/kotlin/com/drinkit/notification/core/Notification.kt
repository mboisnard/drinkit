package com.drinkit.notification.core

import com.drinkit.documentation.clean.architecture.CoreDomain
import java.util.Locale

/** What to tell [recipient], translated in [locale] only by the channel that sends it. */
@CoreDomain
data class Notification(val content: NotificationContent, val locale: Locale, val recipient: Recipient)

data class Recipient(val value: String)

/** The [kind] of message, which each channel writes its own way, and the values it places by name. */
data class NotificationContent(val kind: String, val values: Map<String, Any> = emptyMap())
