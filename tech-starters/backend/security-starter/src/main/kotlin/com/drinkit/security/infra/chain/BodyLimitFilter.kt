package com.drinkit.security.infra.chain

import jakarta.servlet.FilterChain
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.http.HttpStatus
import org.springframework.util.unit.DataSize
import org.springframework.web.ErrorResponseException
import org.springframework.web.filter.OncePerRequestFilter
import org.springframework.web.util.ContentCachingRequestWrapper

/**
 * Refuses a request body over [maxSize] with a 413: Tomcat limits forms and uploads only. The parts of a multipart
 * request do not go through the wrapped stream, and keep the limits of `spring.servlet.multipart`.
 *
 * RFC 9110: 15.5.14 (413 Content Too Large). OWASP: API4:2023 Unrestricted Resource Consumption, REST Security Cheat
 * Sheet (request size limit).
 */
internal class BodyLimitFilter(private val maxSize: DataSize) : OncePerRequestFilter() {

    override fun doFilterInternal(request: HttpServletRequest, response: HttpServletResponse, chain: FilterChain) {
        val isMultipart = request.contentType?.startsWith("multipart/", ignoreCase = true) == true
        if (!isMultipart && request.contentLengthLong > maxSize.toBytes()) throw bodyTooLarge()

        chain.doFilter(LimitedBodyRequest(request, maxSize), response)
    }
}

// A chunked body does not announce its size: the limit applies while it is read
private class LimitedBodyRequest(request: HttpServletRequest, maxSize: DataSize) :
    ContentCachingRequestWrapper(request, maxSize.toBytes().toInt()) {

    override fun handleContentOverflow(contentCacheLimit: Int): Unit = throw bodyTooLarge()
}

private fun bodyTooLarge() = ErrorResponseException(HttpStatus.CONTENT_TOO_LARGE)
