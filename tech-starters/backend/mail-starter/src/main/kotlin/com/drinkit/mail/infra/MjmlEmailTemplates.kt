package com.drinkit.mail.infra

import ch.digitalfondue.mjml4j.Mjml4j
import com.drinkit.mail.Content
import com.drinkit.mail.EmailTemplates
import org.springframework.core.io.DefaultResourceLoader
import org.springframework.core.io.Resource
import org.springframework.core.io.ResourceLoader
import org.springframework.util.StringUtils.applyRelativePath
import org.springframework.util.StringUtils.cleanPath
import java.util.Locale
import java.util.concurrent.ConcurrentHashMap
import kotlin.text.Charsets.UTF_8

internal class MjmlEmailTemplates(location: String, resourceLoader: ResourceLoader = DefaultResourceLoader()) :
    EmailTemplates {

    private val folder = resourceLoader.getResource(location.removeSuffix("/") + "/")

    private val compiled = ConcurrentHashMap<Pair<String, String>, Template>()

    override fun render(name: String, locale: Locale, valueOf: (placeholder: String) -> String): Content {
        val template = compiled.computeIfAbsent(name to locale.toLanguageTag()) { compile(name, it.second) }

        return Content(
            text = template.text.fill(valueOf),
            html = template.html.fill { valueOf(it).escaped() },
            inline = template.images,
        )
    }

    private fun compile(name: String, language: String): Template {
        val html = Mjml4j.render(
            read("$name.mjml"),
            Mjml4j.Configuration(language, Mjml4j.TextDirection.LTR, Includes()),
        )

        // mjml4j copies a tag it does not know into the HTML instead of refusing it
        UNKNOWN_TAG.find(html)?.let { error("$name.mjml uses <${it.groupValues[1]}>, which MJML does not know") }

        val images = CONTENT_ID.findAll(html).map { it.groupValues[1] }.associateWith(::existing)
        return Template(html, read("$name.txt"), images)
    }

    private fun existing(path: String): Resource =
        folder.createRelative(path).also { check(it.exists()) { "No email template file at ${it.description}" } }

    private fun read(path: String): String = existing(path).getContentAsString(UTF_8)

    // Its failure must not be an IOException, which mjml4j swallows into an HTML comment, and the partial is trimmed:
    // mjml4j fails on a line break after its root
    private inner class Includes : Mjml4j.IncludeResolver {
        override fun resolvePath(name: String, parent: String?): String =
            cleanPath(parent?.let { applyRelativePath(it, name) } ?: name)

        override fun readResource(path: String): String = read(path).trim()
    }

    private class Template(val html: String, val text: String, val images: Map<String, Resource>)

    private companion object {
        val PLACEHOLDER = Regex("""\{\{\s*([\w.-]+)\s*}}""")
        val UNKNOWN_TAG = Regex("""<(mj-[\w-]+)""")
        val CONTENT_ID = Regex("""src="cid:([^"]+)"""")

        fun String.fill(valueOf: (String) -> String): String = PLACEHOLDER.replace(this) { valueOf(it.groupValues[1]) }

        fun String.escaped(): String = replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            .replace("\"", "&quot;").replace("'", "&#39;")
    }
}
