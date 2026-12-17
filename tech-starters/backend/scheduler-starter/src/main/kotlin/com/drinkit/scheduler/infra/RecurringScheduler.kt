package com.drinkit.scheduler.infra

import com.github.kagkarlsson.scheduler.Scheduler
import com.github.kagkarlsson.scheduler.task.FailureHandler.OnFailureRetryLater
import com.github.kagkarlsson.scheduler.task.helper.Tasks
import org.springframework.context.ConfigurableApplicationContext
import org.springframework.context.SmartLifecycle
import java.time.Clock
import java.time.Duration
import javax.sql.DataSource

/** Started last, once every bean exists, so that a run never finds a bean still starting. */
internal class RecurringScheduler(
    private val context: ConfigurableApplicationContext,
    private val dataSource: DataSource,
    private val clock: Clock,
    private val properties: SchedulerProperties,
    private val runs: TaskRuns,
) : SmartLifecycle {

    var tasks: List<DeclaredTask> = emptyList()
        private set

    @Volatile
    private var scheduler: Scheduler? = null

    override fun start() {
        tasks = declaredTasksOf(context, clock.zone)
        val recurring = tasks.map { task ->
            Tasks.recurring(task.name, task.trigger)
                .onFailure(OnFailureRetryLater(RETRY_DELAY))
                .execute { _, _ -> task.run() }
        }

        scheduler = Scheduler.create(dataSource)
            .startTasks(recurring)
            .tableName("drinkit_starters.scheduled_task")
            .clock { clock.instant() }
            .pollingInterval(properties.pollingInterval)
            // The pool of the application turns auto-commit off, as postgresql-starter sets it
            .commitWhenAutocommitDisabled(true)
            .addSchedulerListener(runs)
            .build()
            .also { it.start() }
    }

    override fun stop() {
        scheduler?.stop()
        scheduler = null
    }

    override fun isRunning() = scheduler != null

    private companion object {
        val RETRY_DELAY: Duration = Duration.ofMinutes(5)
    }
}
