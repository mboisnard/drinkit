package com.drinkit.notification

import com.drinkit.i18n.catalogTranslations
import com.drinkit.mail.Recipients
import com.drinkit.mail.SpyEmailSender
import com.drinkit.mail.mjmlEmailTemplates
import com.drinkit.notification.core.Notification
import com.drinkit.notification.core.NotificationContent
import com.drinkit.notification.core.Recipient
import com.drinkit.notification.spi.NotificationSender
import com.drinkit.notification.spi.NotificationSenderTestContract
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import io.kotest.matchers.string.shouldContain
import org.junit.jupiter.api.Test
import org.junit.jupiter.params.ParameterizedTest
import org.junit.jupiter.params.provider.CsvSource
import java.util.Locale

internal class EmailNotificationSenderTest : NotificationSenderTestContract() {

    private val emailSender = SpyEmailSender()
    private val notifications = EmailNotificationSender(
        emailSender,
        catalogTranslations(prefixes = setOf("mail")),
        mjmlEmailTemplates(),
    )

    override fun fetchNotificationSender(): NotificationSender = notifications

    override fun codeSentTo(recipient: Recipient) = emailSender.findLastSentEmail()
        ?.takeIf { Recipients.Recipient(recipient.value) in it.recipients.values }
        ?.let { email -> Regex("\\d{6}").find(email.content.text)?.value }

    @ParameterizedTest
    @CsvSource(
        "en, Your DrinkIt sign-in code, Your sign-in code",
        "fr, Votre code de connexion à DrinkIt, Votre code de connexion",
        "it, Your DrinkIt sign-in code, Your sign-in code",
    )
    fun `an email reads in the language of its notification, English when the catalog lacks it`(
        language: String,
        subject: String,
        title: String,
    ) {
        // When
        val email = queued(aSignInCodeNotification(Locale.forLanguageTag(language)))

        // Then
        email.subject.value shouldBe subject
        email.content.html.shouldNotBeNull() shouldContain title
        email.content.text shouldContain title
    }

    @Test
    fun `the body of the HTML shows the values of the notification, not only its preview`() {
        // When
        val content = queued(aSignInCodeNotification(Locale.ENGLISH)).content

        // Then
        content.html.shouldNotBeNull() shouldContain ">042137<"
    }

    @Test
    fun `the plain text of an email places the values of its notification`() {
        // When
        val content = queued(aSignInCodeNotification(Locale.ENGLISH)).content

        // Then
        content.text shouldContain "042137"
    }

    private fun queued(notification: Notification) =
        notifications.queue(notification).let { emailSender.findLastSentEmail().shouldNotBeNull() }

    private fun aSignInCodeNotification(locale: Locale) = Notification(
        content = NotificationContent("signInCode", mapOf("code" to "042137")),
        locale = locale,
        recipient = Recipient("ada@drinkit.test"),
    )
}
