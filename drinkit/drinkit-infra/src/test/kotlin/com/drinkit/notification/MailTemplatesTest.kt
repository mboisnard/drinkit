package com.drinkit.notification

import com.drinkit.i18n.catalogTranslations
import com.drinkit.mail.mjmlEmailTemplates
import io.kotest.matchers.collections.shouldNotBeEmpty
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.string.shouldNotContain
import org.junit.jupiter.params.ParameterizedTest
import org.junit.jupiter.params.provider.Arguments
import org.junit.jupiter.params.provider.MethodSource
import org.springframework.core.io.support.PathMatchingResourcePatternResolver
import java.util.Locale

internal class MailTemplatesTest {

    private val templates = mjmlEmailTemplates()
    private val translations = catalogTranslations(prefixes = setOf("mail"))

    @ParameterizedTest(name = "{0} in {1}")
    @MethodSource("templatesInEachLanguage")
    fun `every template of the emails renders in each language of the catalog, each placeholder filled`(
        name: String,
        language: String,
    ) {
        // Given
        val locale = Locale.forLanguageTag(language)

        // When
        val content = templates.render(name, locale) { textOf(it, locale) }

        // Then
        val html = content.html.shouldNotBeNull()
        html shouldNotContain "{{"
        content.text shouldNotContain "{{"
    }

    @ParameterizedTest(name = "{0} in {1}")
    @MethodSource("templatesInEachLanguage")
    fun `no template loads a font from outside the email, which would tell a third party who opens it`(
        name: String,
        language: String,
    ) {
        // Given
        val locale = Locale.forLanguageTag(language)

        // When
        val html = templates.render(name, locale) { textOf(it, locale) }.html.shouldNotBeNull()

        // Then
        html shouldNotContain "@import"
        html shouldNotContain "<link"
    }

    // A placeholder with a dot is a key of the catalog, any other one a value of the notification
    private fun textOf(placeholder: String, locale: Locale) =
        if ('.' in placeholder) translations.translate("mail.$placeholder", locale, emptyMap()) else "«$placeholder»"

    private companion object {
        val RESOURCES = PathMatchingResourcePatternResolver()

        @JvmStatic
        fun templatesInEachLanguage(): List<Arguments> {
            val names = RESOURCES.getResources(
                "classpath:mail/*.mjml",
            ).map { it.filename.orEmpty().removeSuffix(".mjml") }
            val languages = RESOURCES.getResources(
                "classpath:translations/*.json",
            ).map { it.filename.orEmpty().removeSuffix(".json") }

            return names.shouldNotBeEmpty().flatMap { name -> languages.map { Arguments.of(name, it) } }
        }
    }
}
