package com.drinkit.scheduler.infra

import org.jooq.DSLContext
import org.springframework.boot.autoconfigure.AutoConfiguration
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean
import org.springframework.boot.autoconfigure.condition.ConditionalOnBooleanProperty
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean
import org.springframework.boot.context.properties.EnableConfigurationProperties
import org.springframework.boot.jooq.autoconfigure.JooqAutoConfiguration
import org.springframework.context.ConfigurableApplicationContext
import org.springframework.context.annotation.Bean
import org.springframework.transaction.PlatformTransactionManager
import org.springframework.transaction.support.TransactionTemplate
import java.time.Clock
import javax.sql.DataSource

@AutoConfiguration(after = [JooqAutoConfiguration::class])
@ConditionalOnBean(DSLContext::class)
@ConditionalOnBooleanProperty("starters.scheduler.enabled", matchIfMissing = true)
@EnableConfigurationProperties(SchedulerProperties::class)
internal class SchedulerAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    fun taskRuns(dsl: DSLContext, transactions: PlatformTransactionManager, clock: Clock) =
        TaskRuns(dsl, TransactionTemplate(transactions), clock)

    @Bean
    @ConditionalOnMissingBean
    fun recurringScheduler(
        context: ConfigurableApplicationContext,
        dataSource: DataSource,
        clock: Clock,
        properties: SchedulerProperties,
        runs: TaskRuns,
    ) = RecurringScheduler(context, dataSource, clock, properties, runs)
}
