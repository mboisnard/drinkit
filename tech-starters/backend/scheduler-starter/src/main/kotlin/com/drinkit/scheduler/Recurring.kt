package com.drinkit.scheduler

import com.drinkit.documentation.tech.starter.TechStarterTool

/**
 * Runs the method on one instance at a time, on a [cron] of six fields or a [fixedDelay] such as `PT5M` after the end
 * of its last run. [name] identifies the task across instances and deployments: renaming it schedules a new task.
 */
@TechStarterTool
@Target(AnnotationTarget.FUNCTION)
@Retention(AnnotationRetention.RUNTIME)
annotation class Recurring(
    val name: String,
    val cron: String = "",
    val fixedDelay: String = "",
    val description: String = "",
)
