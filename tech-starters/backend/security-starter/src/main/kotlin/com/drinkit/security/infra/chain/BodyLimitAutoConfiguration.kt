package com.drinkit.security.infra.chain

import com.drinkit.security.infra.SecurityStarterProperties
import org.springframework.boot.autoconfigure.AutoConfiguration
import org.springframework.boot.autoconfigure.condition.ConditionalOnBooleanProperty
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication
import org.springframework.boot.web.servlet.FilterRegistrationBean
import org.springframework.context.annotation.Bean
import org.springframework.core.Ordered

// After the filters of observability-starter, which answer what this one throws, and ahead of the security chain and
// of Spring Boot's FormContentFilter, which both read bodies
private const val FIRST_TO_READ_A_BODY = Ordered.HIGHEST_PRECEDENCE + 3

@AutoConfiguration(after = [SecurityAutoConfiguration::class])
@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
@ConditionalOnBooleanProperty("starters.security.enabled", matchIfMissing = true)
internal class BodyLimitAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean(name = ["bodyLimitFilter"])
    fun bodyLimitFilter(properties: SecurityStarterProperties) =
        FilterRegistrationBean(BodyLimitFilter(properties.maxBodySize)).apply { order = FIRST_TO_READ_A_BODY }
}
