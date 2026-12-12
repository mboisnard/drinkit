package com.drinkit.mail.infra

import com.drinkit.mail.mjmlEmailTemplates
import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.collections.shouldContainExactly
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import io.kotest.matchers.string.shouldContain
import org.junit.jupiter.api.Test
import java.util.Locale

internal class MjmlEmailTemplatesTest {

    private val templates = mjmlEmailTemplates()

    private val values = mapOf("name" to "Jane")

    @Test
    fun `a partial the template includes lands in the HTML`() {
        // When
        val html = templates.render("greeting", Locale.ENGLISH, values::getValue).html.shouldNotBeNull()

        // Then
        html shouldContain "Sent by Example"
    }

    @Test
    fun `each placeholder of the HTML takes the value of the caller, escaped`() {
        // When
        val html = templates.render("greeting", Locale.ENGLISH) { "<Jane & co>" }.html.shouldNotBeNull()

        // Then
        html shouldContain "Hello &lt;Jane &amp; co&gt;"
    }

    @Test
    fun `the text part comes from the text template, with the values of the caller as they are`() {
        // When
        val text = templates.render("greeting", Locale.ENGLISH) { "<Jane & co>" }.text

        // Then
        text shouldBe "Hello <Jane & co>\n"
    }

    @Test
    fun `an image the template shows by its Content-ID comes from the folder of the templates`() {
        // When
        val inline = templates.render("greeting", Locale.ENGLISH, values::getValue).inline

        // Then
        inline.keys shouldContainExactly setOf("logo.png")
        inline.getValue("logo.png").exists() shouldBe true
    }

    @Test
    fun `a template that includes a missing partial fails`() {
        // When & Then
        shouldThrow<IllegalStateException> { templates.render("missing-partial", Locale.ENGLISH, values::getValue) }
            .message shouldContain "layout/nowhere.mjml"
    }

    @Test
    fun `a template with a tag MJML does not know fails`() {
        // When & Then
        shouldThrow<IllegalStateException> { templates.render("unknown-tag", Locale.ENGLISH, values::getValue) }
            .message shouldContain "mj-txt"
    }
}
