package com.drinkit.security.infra.chain

import jakarta.servlet.FilterChain
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.security.access.AccessDeniedException
import org.springframework.security.web.access.AccessDeniedHandler
import org.springframework.web.filter.OncePerRequestFilter

private val SAFE_METHODS = setOf("GET", "HEAD", "OPTIONS", "TRACE")
private val SAME_SITE_VALUES = setOf("same-origin", "none")

/**
 * A second line against CSRF, in case a token leaks. A request without `Sec-Fetch-Site`, from an older browser or a
 * non-browser client, goes on to the CSRF check.
 *
 * OWASP: ASVS 5.0 V3.5.1, V3.5.3, CSRF Prevention Cheat Sheet (Fetch Metadata headers). W3C: Fetch Metadata 2.3
 * (Sec-Fetch-Site).
 */
internal class FetchMetadataFilter(private val refusal: AccessDeniedHandler) : OncePerRequestFilter() {

    override fun doFilterInternal(request: HttpServletRequest, response: HttpServletResponse, chain: FilterChain) {
        val site = request.getHeader("Sec-Fetch-Site")

        if (request.method in SAFE_METHODS || site == null || site in SAME_SITE_VALUES) {
            chain.doFilter(request, response)
        } else {
            refusal.handle(request, response, AccessDeniedException("Cross-site request"))
        }
    }
}
