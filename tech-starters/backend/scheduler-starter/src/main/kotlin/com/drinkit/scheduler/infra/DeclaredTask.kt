package com.drinkit.scheduler.infra

import com.drinkit.scheduler.Recurring
import com.github.kagkarlsson.scheduler.task.schedule.FixedDelay
import com.github.kagkarlsson.scheduler.task.schedule.Schedule
import com.github.kagkarlsson.scheduler.task.schedule.Schedules
import org.springframework.aop.framework.autoproxy.AutoProxyUtils
import org.springframework.aop.scope.ScopedProxyUtils
import org.springframework.aop.support.AopUtils
import org.springframework.context.ConfigurableApplicationContext
import org.springframework.core.annotation.AnnotatedElementUtils.findMergedAnnotation
import org.springframework.util.ReflectionUtils.getUniqueDeclaredMethods
import java.lang.reflect.Method
import java.time.Duration
import java.time.ZoneId

internal class DeclaredTask(
    val name: String,
    val description: String,
    val schedule: String,
    val trigger: Schedule,
    val run: () -> Unit,
)

internal fun declaredTasksOf(context: ConfigurableApplicationContext, zone: ZoneId): List<DeclaredTask> {
    val beans = context.getBeanNamesForType(Any::class.java).filterNot(ScopedProxyUtils::isScopedTarget)
    val tasks = beans.flatMap { bean ->
        val type = AutoProxyUtils.determineTargetClass(context.beanFactory, bean) ?: return@flatMap emptyList()
        getUniqueDeclaredMethods(type).mapNotNull { method ->
            findMergedAnnotation(method, Recurring::class.java)?.let { taskOf(context, zone, bean, method, it) }
        }
    }

    require(tasks.distinctBy { it.name }.size == tasks.size) { "Two recurring tasks share a name" }
    return tasks
}

private fun taskOf(
    context: ConfigurableApplicationContext,
    zone: ZoneId,
    bean: String,
    method: Method,
    recurring: Recurring,
) = with(recurring) {
    val cron = context.beanFactory.resolveEmbeddedValue(cron).orEmpty()
    val delay = context.beanFactory.resolveEmbeddedValue(fixedDelay).orEmpty()
    require(cron.isEmpty() != delay.isEmpty()) { "Recurring task $name: give either a cron or a fixedDelay" }
    require(method.parameterCount == 0) { "Recurring task $name: its method takes no parameter" }

    val schedule = cron.ifEmpty { delay }
    val trigger = runCatching {
        if (cron.isEmpty()) FixedDelay.of(Duration.parse(delay)) else Schedules.cron(cron, zone)
    }.getOrElse { throw IllegalArgumentException("Recurring task $name: $schedule is no cron or delay", it) }

    // The method of the bean the context hands out, so that a proxy around it, such as a transaction, still applies
    val invocable = AopUtils.selectInvocableMethod(method, context.getType(bean))
    DeclaredTask(name, description, schedule, trigger) {
        AopUtils.invokeJoinpointUsingReflection(context.getBean(bean), invocable, emptyArray())
    }
}
