package com.drinkit.notification.spi

import com.drinkit.notification.core.Notification
import com.drinkit.notification.core.NotificationContent
import com.drinkit.notification.core.Recipient
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import java.util.Locale

abstract class NotificationSenderTestContract {

    private val sender: NotificationSender by lazy { fetchNotificationSender() }

    abstract fun fetchNotificationSender(): NotificationSender

    /** The sign-in code of the last notification sent to [recipient], null when it was sent to someone else. */
    abstract fun codeSentTo(recipient: Recipient): String?

    @Test
    fun `sends a notification to its recipient, with its values`() {
        // When
        sender.queue(aSignInCodeNotification())

        // Then
        codeSentTo(ADA) shouldBe "042137"
    }

    @Test
    fun `sends a notification to nobody else`() {
        // When
        sender.queue(aSignInCodeNotification())

        // Then
        codeSentTo(GRACE) shouldBe null
    }

    private fun aSignInCodeNotification() = Notification(
        content = NotificationContent("signInCode", mapOf("code" to "042137")),
        locale = Locale.ENGLISH,
        recipient = ADA,
    )

    private companion object {
        val ADA = Recipient("ada@drinkit.test")
        val GRACE = Recipient("grace@drinkit.test")
    }
}
