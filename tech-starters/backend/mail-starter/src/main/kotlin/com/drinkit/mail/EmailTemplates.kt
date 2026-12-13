package com.drinkit.mail

import com.drinkit.documentation.tech.starter.TechStarterTool
import java.util.Locale

@TechStarterTool
fun interface EmailTemplates {

    /**
     * Renders `<name>.mjml` and `<name>.txt` of `starters.mail.templates.location`, each `{{placeholder}}` replaced
     * by [valueOf]: escaped in the HTML, as it is in the text.
     */
    fun render(name: String, locale: Locale, valueOf: (placeholder: String) -> String): Content
}
