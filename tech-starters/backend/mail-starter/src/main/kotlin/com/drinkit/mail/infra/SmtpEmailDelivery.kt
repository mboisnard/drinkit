package com.drinkit.mail.infra

import com.drinkit.messaging.PlatformEventHandler
import io.github.oshai.kotlinlogging.KotlinLogging
import org.springframework.mail.MailException
import org.springframework.mail.javamail.JavaMailSender
import org.springframework.mail.javamail.MimeMessageHelper

internal class SmtpEmailDelivery(private val mailSender: JavaMailSender) {

    private val logger = KotlinLogging.logger { }

    @PlatformEventHandler("mail.delivery.queue", idempotent = true)
    fun deliver(command: SendEmail) {
        val email = command.email
        val message = mailSender.createMimeMessage()
        val helper = MimeMessageHelper(message, true)

        helper.setFrom(email.sender.value)
        helper.setTo(email.recipients.addresses().toTypedArray())
        helper.setSubject(email.subject.value)
        val content = email.content
        if (content.html == null) helper.setText(content.text) else helper.setText(content.text, content.html)
        content.inline.forEach { (contentId, image) -> helper.addInline(contentId, image) }

        try {
            mailSender.send(message)
        } catch (ex: MailException) {
            logger.warn(ex) { "Sending the email \"${email.subject.value}\" failed" }
            throw ex
        }
    }
}
