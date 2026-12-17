package com.drinkit.scheduler.infra

import com.drinkit.security.EndpointRules
import com.drinkit.security.endpointRules
import org.springframework.boot.autoconfigure.AutoConfiguration
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication
import org.springframework.context.annotation.Bean
import org.springframework.http.HttpMethod

// Of its own, so that the coverage of the application's access rules finds it without the other beans
@AutoConfiguration
@ConditionalOnClass(EndpointRules::class)
@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
internal class SchedulerSecurityAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean(name = ["schedulerAccessRules"])
    fun schedulerAccessRules(): EndpointRules = endpointRules {
        authorize(HttpMethod.GET, SCHEDULED_TASKS_PATH, hasRole("ADMIN"))
    }
}
