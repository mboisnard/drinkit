package com.drinkit.security.infra.chain

import com.drinkit.security.SecuredApplicationTest
import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import org.springframework.http.HttpStatus
import org.springframework.http.MediaType
import org.springframework.mock.web.MockFilterChain
import org.springframework.mock.web.MockHttpServletRequest
import org.springframework.mock.web.MockHttpServletResponse
import org.springframework.test.web.servlet.MockMvc
import org.springframework.util.unit.DataSize
import org.springframework.web.ErrorResponseException

private const val LIMIT = 64 * 1024

@SecuredApplicationTest
internal class BodyLimitTest(private val mockMvc: MockMvc) {

    @Test
    fun `refuses a body over 64 KB`() {
        // Given
        val request = MockHttpServletRequest("POST", "/login/webauthn").apply { setContent(ByteArray(LIMIT + 1)) }

        // When
        val refusal = shouldThrow<ErrorResponseException> { mockMvc.perform { request } }

        // Then
        refusal.statusCode shouldBe HttpStatus.CONTENT_TOO_LARGE
    }

    // Spring Boot's FormContentFilter reads the form of a PUT ahead of the security chain
    @Test
    fun `refuses a chunked body over 64 KB, whichever filter reads it first`() {
        // Given
        val request = object : MockHttpServletRequest("PUT", "/api/public/ping") {
            override fun getContentLengthLong() = -1L
        }
        request.contentType = MediaType.APPLICATION_FORM_URLENCODED_VALUE
        request.setContent(ByteArray(LIMIT + 1))

        // When
        val refusal = shouldThrow<ErrorResponseException> { mockMvc.perform { request } }

        // Then
        refusal.statusCode shouldBe HttpStatus.CONTENT_TOO_LARGE
    }

    @Test
    fun `lets an upload over 64 KB through, but no filter read it as JSON`() {
        // Given
        val upload = MockHttpServletRequest().apply {
            contentType = MediaType.MULTIPART_FORM_DATA_VALUE
            setContent(ByteArray(LIMIT + 1))
        }
        val endpoint = MockFilterChain()

        // When
        BodyLimitFilter(DataSize.ofBytes(LIMIT.toLong())).doFilter(upload, MockHttpServletResponse(), endpoint)

        // Then
        shouldThrow<ErrorResponseException> { endpoint.request!!.inputStream.readAllBytes() }
    }
}
