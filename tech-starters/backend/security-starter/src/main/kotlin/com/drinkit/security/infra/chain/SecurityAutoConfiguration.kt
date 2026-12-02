package com.drinkit.security.infra.chain

import com.drinkit.security.CurrentVisitor
import com.drinkit.security.EndpointRules
import com.drinkit.security.infra.SecurityErrorResponses
import com.drinkit.security.infra.SecurityStarterProperties
import com.drinkit.security.infra.SecurityStarterProperties.Cookie.Companion.SAME_SITE
import com.drinkit.security.infra.code.CODE_REQUEST_PATH
import com.drinkit.security.infra.code.CODE_SIGN_IN_PATH
import com.drinkit.security.infra.events.SecurityEventLogger
import com.drinkit.security.infra.passkey.PasskeySignIn
import com.drinkit.security.infra.passkey.passkeyRules
import jakarta.servlet.DispatcherType
import org.springframework.beans.factory.ObjectProvider
import org.springframework.beans.factory.annotation.Qualifier
import org.springframework.boot.autoconfigure.AutoConfiguration
import org.springframework.boot.autoconfigure.condition.ConditionalOnBooleanProperty
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication
import org.springframework.boot.context.properties.EnableConfigurationProperties
import org.springframework.boot.security.autoconfigure.web.servlet.ServletWebSecurityAutoConfiguration
import org.springframework.context.ApplicationContext
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Lazy
import org.springframework.http.HttpMethod
import org.springframework.http.HttpStatus
import org.springframework.security.authorization.AuthorizationEventPublisher
import org.springframework.security.authorization.SpringAuthorizationEventPublisher
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.config.annotation.web.invoke
import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.security.web.SecurityFilterChain
import org.springframework.security.web.access.intercept.AuthorizationFilter
import org.springframework.security.web.authentication.RememberMeServices
import org.springframework.security.web.authentication.logout.CookieClearingLogoutHandler
import org.springframework.security.web.authentication.logout.HeaderWriterLogoutHandler
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler
import org.springframework.security.web.authentication.session.ChangeSessionIdAuthenticationStrategy
import org.springframework.security.web.authentication.session.CompositeSessionAuthenticationStrategy
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy
import org.springframework.security.web.context.DelegatingSecurityContextRepository
import org.springframework.security.web.context.HttpSessionSecurityContextRepository
import org.springframework.security.web.context.RequestAttributeSecurityContextRepository
import org.springframework.security.web.context.SecurityContextRepository
import org.springframework.security.web.csrf.CookieCsrfTokenRepository
import org.springframework.security.web.csrf.CsrfAuthenticationStrategy
import org.springframework.security.web.csrf.CsrfFilter
import org.springframework.security.web.csrf.CsrfToken
import org.springframework.security.web.csrf.CsrfTokenRepository
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler
import org.springframework.security.web.header.writers.ClearSiteDataHeaderWriter
import org.springframework.security.web.header.writers.ClearSiteDataHeaderWriter.Directive
import org.springframework.security.web.header.writers.CrossOriginOpenerPolicyHeaderWriter.CrossOriginOpenerPolicy
import org.springframework.security.web.header.writers.CrossOriginResourcePolicyHeaderWriter.CrossOriginResourcePolicy
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter.ReferrerPolicy
import org.springframework.security.web.savedrequest.NullRequestCache
import org.springframework.security.web.util.matcher.AnyRequestMatcher
import org.springframework.security.web.util.matcher.DispatcherTypeRequestMatcher
import org.springframework.web.servlet.DispatcherServlet
import org.springframework.web.servlet.HandlerExceptionResolver
import org.springframework.web.servlet.function.RouterFunction
import org.springframework.web.servlet.function.RouterFunctions
import org.springframework.web.servlet.function.ServerResponse

private const val LOGOUT_PATH = "/api/auth/logout"
private const val CSRF_PATH = "/api/auth/csrf"

private const val MANAGEMENT_WEB_SECURITY =
    "org.springframework.boot.security.autoconfigure.actuate.web.servlet.ManagementWebSecurityAutoConfiguration"

/**
 * Refuses any request no [EndpointRules] matches, so that a new endpoint is closed until someone opens it.
 *
 * OWASP: ASVS 5.0 V8.2.1, V3.4, V3.5.1, Authorization, HTTP Headers and CSRF Prevention Cheat Sheets (deny by
 * default, security headers, double-submit token).
 */
@AutoConfiguration(
    before = [ServletWebSecurityAutoConfiguration::class],
    beforeName = [MANAGEMENT_WEB_SECURITY],
)
@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
@ConditionalOnBooleanProperty("starters.security.enabled", matchIfMissing = true)
@EnableConfigurationProperties(SecurityStarterProperties::class)
@EnableMethodSecurity
internal class SecurityAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    fun currentVisitor(): CurrentVisitor = RequestCurrentVisitor()

    @Bean
    @ConditionalOnMissingBean
    @Suppress("LongParameterList")
    fun securityFilterChain(
        http: HttpSecurity,
        endpointRules: ObjectProvider<EndpointRules>,
        rememberMeServices: ObjectProvider<RememberMeServices>,
        passkeys: ObjectProvider<PasskeySignIn>,
        csrfTokenRepository: CsrfTokenRepository,
        sessionAuthenticationStrategy: SessionAuthenticationStrategy,
        securityContextRepository: SecurityContextRepository,
        properties: SecurityStarterProperties,
        errorResponses: SecurityErrorResponses,
    ): SecurityFilterChain {
        protectAgainstCsrf(http, csrfTokenRepository, endpointRules)
        rememberMeServices.ifAvailable { services -> http.rememberMe { it.rememberMeServices(services) } }
        passkeys.ifAvailable { it.configure(http) }

        http {
            securityContext { this.securityContextRepository = securityContextRepository }
            sessionManagement { this.sessionAuthenticationStrategy = sessionAuthenticationStrategy }
            exceptionHandling {
                authenticationEntryPoint = errorResponses
                accessDeniedHandler = errorResponses
            }
            // An API never replays a refused request, and saving one would open a session for each anonymous caller
            requestCache { requestCache = NullRequestCache() }
            logout {
                logoutUrl = LOGOUT_PATH
                logoutSuccessHandler = HttpStatusReturningLogoutSuccessHandler(HttpStatus.NO_CONTENT)
                addLogoutHandler(
                    CookieClearingLogoutHandler(
                        properties.cookie.forSite(properties.cookie.session, null, 0),
                        properties.cookie.forSite(properties.cookie.rememberMe, null, 0),
                    ),
                )
                // Cookies are expired one by one above: Chrome applies the "cookies" directive to every subdomain,
                // which would sign the user out of the sibling applications. W3C: Clear Site Data 3.1, ASVS 5.0 V14.3.1
                addLogoutHandler(
                    HeaderWriterLogoutHandler(ClearSiteDataHeaderWriter(Directive.CACHE, Directive.STORAGE)),
                )
            }
            // RFC 6797 6.1 (HSTS), W3C CSP3 6.4.2 (frame-ancestors), W3C Referrer Policy 3.7, WHATWG HTML 7.1.3 (COOP),
            // WHATWG Fetch 3.7 (CORP). OWASP: ASVS 5.0 V3.4.1, V3.4.3, V3.4.5, V3.4.6, V3.4.8
            headers {
                contentSecurityPolicy { policyDirectives = "default-src 'none'; frame-ancestors 'none'" }
                // On every request: TLS may end at a proxy, and the application then receives plain HTTP
                httpStrictTransportSecurity { requestMatcher = AnyRequestMatcher.INSTANCE }
                referrerPolicy { policy = ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN }
                permissionsPolicy { policy = "camera=(), microphone=(), geolocation=()" }
                crossOriginOpenerPolicy { policy = CrossOriginOpenerPolicy.SAME_ORIGIN }
                crossOriginResourcePolicy { policy = CrossOriginResourcePolicy.SAME_ORIGIN }
            }
            addFilterBefore<CsrfFilter>(VisitorFilter(properties.cookie, properties.visitor.validity))
            addFilterBefore<CsrfFilter>(FetchMetadataFilter(errorResponses))
            addFilterAfter<AuthorizationFilter>(UserIdLoggingFilter(SecurityContextHolder.getContextHolderStrategy()))
            authorizeHttpRequests {
                authorize(DispatcherTypeRequestMatcher(DispatcherType.ERROR), permitAll)
                authorize(HttpMethod.POST, CODE_REQUEST_PATH, permitAll)
                authorize(HttpMethod.POST, CODE_SIGN_IN_PATH, permitAll)
                authorize(HttpMethod.POST, LOGOUT_PATH, permitAll)
                authorize(HttpMethod.GET, CSRF_PATH, permitAll)
                if (properties.passkey.enabled) passkeyRules()
                endpointRules.orderedStream().forEach { it.declare(this) }
                authorize(anyRequest, UnruledEndpoint)
            }
        }

        return http.build()
    }

    // Outside the Kotlin DSL, which has no spa() yet (spring-security#18332)
    private fun protectAgainstCsrf(
        http: HttpSecurity,
        csrfTokenRepository: CsrfTokenRepository,
        endpointRules: ObjectProvider<EndpointRules>,
    ) {
        http.csrf { csrf ->
            csrf.spa().csrfTokenRepository(csrfTokenRepository)
            endpointRules.orderedStream().forEach { rules ->
                rules.csrfFree().forEach { csrf.ignoringRequestMatchers(it) }
            }
        }
    }

    // Also the RequestRejectedHandler that Spring Security gives the firewall of its FilterChainProxy
    @Bean
    @ConditionalOnMissingBean
    fun securityErrorResponses(
        // Lazy: the chain is built before Spring MVC, and the tests of the rules build it without Spring MVC
        @Lazy @Qualifier(DispatcherServlet.HANDLER_EXCEPTION_RESOLVER_BEAN_NAME) resolver: HandlerExceptionResolver,
    ): SecurityErrorResponses = SecurityErrorResponses(resolver)

    @Bean
    @ConditionalOnMissingBean
    fun csrfTokenRepository(properties: SecurityStarterProperties): CsrfTokenRepository =
        CookieCsrfTokenRepository.withHttpOnlyFalse().apply {
            setCookieName(properties.cookie.xsrfToken)
            setCookiePath("/")
            setCookieCustomizer { it.secure(properties.cookie.secure).sameSite(SAME_SITE) }
        }

    @Bean
    @ConditionalOnMissingBean
    fun sessionAuthenticationStrategy(csrfTokenRepository: CsrfTokenRepository): SessionAuthenticationStrategy {
        // Without an attribute name of its own, the handler reads the token's: that loads the new token, and writes
        // its cookie in the response of the sign in, which the next unsafe request can send without asking for one
        val newCsrfTokenAtOnce = CsrfTokenRequestAttributeHandler().apply { setCsrfRequestAttributeName(null) }
        val csrf = CsrfAuthenticationStrategy(csrfTokenRepository).apply { setRequestHandler(newCsrfTokenAtOnce) }
        return CompositeSessionAuthenticationStrategy(listOf(ChangeSessionIdAuthenticationStrategy(), csrf))
    }

    @Bean
    @ConditionalOnMissingBean
    fun securityContextRepository(): SecurityContextRepository = DelegatingSecurityContextRepository(
        RequestAttributeSecurityContextRepository(),
        HttpSessionSecurityContextRepository(),
    )

    @Bean
    @ConditionalOnMissingBean(name = ["csrfTokenEndpoint"])
    fun csrfTokenEndpoint(): RouterFunction<ServerResponse> = RouterFunctions.route()
        .GET(CSRF_PATH) { request ->
            // Spring Security creates the token lazily: reading it is what generates it and writes the XSRF cookie
            (request.servletRequest().getAttribute(CsrfToken::class.java.name) as CsrfToken?)?.token
            ServerResponse.noContent().build()
        }
        .build()

    @Bean
    @ConditionalOnMissingBean
    fun securityExceptionsResolver(): SecurityExceptionsResolver = SecurityExceptionsResolver()

    @Bean
    @ConditionalOnMissingBean
    fun securityEventLogger(): SecurityEventLogger = SecurityEventLogger()

    @Bean
    @ConditionalOnMissingBean
    fun authorizationEventPublisher(context: ApplicationContext): AuthorizationEventPublisher =
        SpringAuthorizationEventPublisher(context)
}
