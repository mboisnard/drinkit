package com.drinkit.notification.spi

import com.drinkit.notification.core.Recipient

internal class SpyNotificationSenderTest : NotificationSenderTestContract() {

    private val sender = SpyNotificationSender()

    override fun fetchNotificationSender(): NotificationSender = sender

    override fun codeSentTo(recipient: Recipient) =
        sender.lastSent()?.takeIf { it.recipient == recipient }?.content?.values?.get("code") as String?
}
