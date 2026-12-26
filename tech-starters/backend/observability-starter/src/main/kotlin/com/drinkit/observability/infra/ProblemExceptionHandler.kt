package com.drinkit.observability.infra

import io.github.oshai.kotlinlogging.KotlinLogging
import org.slf4j.MDC
import org.springframework.http.HttpHeaders
import org.springframework.http.HttpStatus
import org.springframework.http.HttpStatusCode
import org.springframework.http.ProblemDetail
import org.springframework.http.ResponseEntity
import org.springframework.http.converter.HttpMessageNotReadableException
import org.springframework.web.ErrorResponseException
import org.springframework.web.bind.MethodArgumentNotValidException
import org.springframework.web.bind.annotation.ControllerAdvice
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.context.request.WebRequest
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler
import tools.jackson.databind.DatabindException

/**
 * Answers every error of Spring MVC with a problem detail carrying the traceId of the request, and an unexpected
 * failure with a 500 that keeps its message in the logs. Abstract, so that the component scan of an application
 * never registers it a second time.
 *
 * RFC 9457: 3.1 (members), 3.2 (extension members, here traceId).
 */
@ControllerAdvice
@Suppress("AbstractClassCanBeConcreteClass")
internal abstract class ProblemExceptionHandler : ResponseEntityExceptionHandler() {

    // Hides the commons-logging logger of ResponseEntityExceptionHandler, which keeps using its own
    @Suppress("PROPERTY_HIDES_JAVA_FIELD")
    private val logger = KotlinLogging.logger { }

    @ExceptionHandler(IllegalArgumentException::class)
    fun handleIllegalArgumentException(ex: Exception, request: WebRequest): ResponseEntity<Any>? {
        logger.warn { ex.message }

        return problem(ex, HttpStatus.BAD_REQUEST, request)
    }

    @ExceptionHandler(Exception::class)
    fun handleUnexpectedException(ex: Exception, request: WebRequest): ResponseEntity<Any>? {
        logger.error(ex) { "Unexpected failure" }

        return problem(ex, HttpStatus.INTERNAL_SERVER_ERROR, request)
    }

    override fun handleMethodArgumentNotValid(
        ex: MethodArgumentNotValidException,
        headers: HttpHeaders,
        status: HttpStatusCode,
        request: WebRequest,
    ): ResponseEntity<Any>? {
        ex.body.setProperty("errors", ex.bindingResult.fieldErrors.map { RefusedField(it.field, it.defaultMessage) })

        return super.handleMethodArgumentNotValid(ex, headers, status, request)
    }

    override fun handleHttpMessageNotReadable(
        ex: HttpMessageNotReadableException,
        headers: HttpHeaders,
        status: HttpStatusCode,
        request: WebRequest,
    ): ResponseEntity<Any>? {
        // Such as the 413 of a body whose size is known only once it is read
        val refusal = ex.mostSpecificCause as? ErrorResponseException
        if (refusal != null) return handleErrorResponseException(refusal, headers, refusal.statusCode, request)

        val problem = ProblemDetail.forStatusAndDetail(status, "Failed to read request")
        RefusedField.of(ex)?.let { problem.setProperty("errors", listOf(it)) }

        return handleExceptionInternal(ex, problem, headers, status, request)
    }

    // The body is final here, including the problem Spring builds from an ErrorResponse
    override fun createResponseEntity(
        body: Any?,
        headers: HttpHeaders,
        statusCode: HttpStatusCode,
        request: WebRequest,
    ): ResponseEntity<Any> {
        // Put there by Micrometer Tracing: the logs of the request share it
        MDC.get("traceId")?.let { traceId -> (body as? ProblemDetail)?.setProperty("traceId", traceId) }

        return super.createResponseEntity(body, headers, statusCode, request)
    }

    private fun problem(ex: Exception, status: HttpStatus, request: WebRequest) =
        handleExceptionInternal(ex, ProblemDetail.forStatus(status), HttpHeaders(), status, request)
}

/** A field of a request body the contract refuses, never with the value sent. */
private data class RefusedField(val field: String, val detail: String?) {

    companion object {

        fun of(unreadable: HttpMessageNotReadableException): RefusedField? =
            (unreadable.cause as? DatabindException)?.path
                ?.takeIf { it.isNotEmpty() }
                ?.joinToString(".") { it.propertyName ?: "${it.index}" }
                ?.let { RefusedField(it, "is missing or invalid") }
    }
}
