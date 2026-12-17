package com.drinkit.scheduler.infra

import org.springframework.boot.autoconfigure.AutoConfiguration
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication
import org.springframework.context.annotation.Bean
import org.springframework.web.servlet.function.RouterFunction
import org.springframework.web.servlet.function.RouterFunctions
import org.springframework.web.servlet.function.ServerResponse

internal const val SCHEDULED_TASKS_PATH = "/admin/scheduled-tasks"

@AutoConfiguration(after = [SchedulerAutoConfiguration::class])
@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
@ConditionalOnBean(RecurringScheduler::class)
internal class SchedulerWebAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean(name = ["scheduledTasksEndpoints"])
    fun scheduledTasksEndpoints(scheduler: RecurringScheduler, runs: TaskRuns): RouterFunction<ServerResponse> =
        RouterFunctions.route()
            .GET(SCHEDULED_TASKS_PATH) { ServerResponse.ok().body(runs.viewOf(scheduler.tasks)) }
            .build()
}
