package com.drinkit.scheduler.infra

import com.drinkit.scheduler.Recurring
import com.drinkit.scheduler.generated.jooq.tables.references.SCHEDULED_TASK
import com.drinkit.scheduler.generated.jooq.tables.references.SCHEDULED_TASK_RUN
import com.github.kagkarlsson.scheduler.event.AbstractSchedulerListener
import com.github.kagkarlsson.scheduler.task.ExecutionComplete
import org.jooq.DSLContext
import org.springframework.transaction.support.TransactionOperations
import java.time.Clock
import java.time.Duration
import java.time.Instant
import java.time.ZoneOffset.UTC

internal data class TaskRun(val instance: String, val startedAt: Instant, val succeeded: Boolean, val error: String?)

internal data class ScheduledTaskView(
    val name: String,
    val description: String,
    val schedule: String,
    val nextRunAt: Instant?,
    val runningOn: String?,
    val consecutiveFailures: Int,
    val runs: List<TaskRun>,
)

/** The history of the runs, which db-scheduler does not keep, forgotten after 30 days. */
internal class TaskRuns(
    private val dsl: DSLContext,
    private val transactions: TransactionOperations,
    private val clock: Clock,
) : AbstractSchedulerListener() {

    override fun onExecutionComplete(complete: ExecutionComplete) {
        val cause = complete.cause.orElse(null)

        // The class of the error only: its message may name a user, and stays in the logs that db-scheduler writes
        transactions.executeWithoutResult {
            dsl.insertInto(SCHEDULED_TASK_RUN)
                .set(SCHEDULED_TASK_RUN.TASK_NAME, complete.execution.taskInstance.taskName)
                .set(SCHEDULED_TASK_RUN.INSTANCE, complete.execution.pickedBy.orEmpty())
                .set(SCHEDULED_TASK_RUN.STARTED_AT, (complete.timeDone - complete.duration).atOffset(UTC))
                .set(SCHEDULED_TASK_RUN.SUCCEEDED, cause == null)
                .set(SCHEDULED_TASK_RUN.ERROR, cause?.javaClass?.name)
                .execute()
        }
    }

    @Recurring(
        name = "forget-old-task-runs",
        cron = "0 30 3 * * *",
        description = "Forgets the history of the scheduled task runs started more than 30 days ago",
    )
    fun forget() {
        transactions.executeWithoutResult {
            dsl.deleteFrom(SCHEDULED_TASK_RUN)
                .where(SCHEDULED_TASK_RUN.STARTED_AT.lt((clock.instant() - RETENTION).atOffset(UTC)))
                .execute()
        }
    }

    fun viewOf(tasks: List<DeclaredTask>): List<ScheduledTaskView> = transactions.execute {
        val rows = dsl.selectFrom(SCHEDULED_TASK).fetch().associateBy { row -> row.taskName }

        tasks.sortedBy(DeclaredTask::name).map { task ->
            val row = rows[task.name]
            ScheduledTaskView(
                name = task.name,
                description = task.description,
                schedule = task.schedule,
                nextRunAt = row?.executionTime?.toInstant(),
                runningOn = row?.pickedBy?.takeIf { row.picked },
                consecutiveFailures = row?.consecutiveFailures?.toInt() ?: 0,
                runs = dsl.selectFrom(SCHEDULED_TASK_RUN)
                    .where(SCHEDULED_TASK_RUN.TASK_NAME.eq(task.name))
                    .orderBy(SCHEDULED_TASK_RUN.STARTED_AT.desc(), SCHEDULED_TASK_RUN.ID.desc())
                    .limit(RUNS_PER_TASK)
                    .fetch { TaskRun(it.instance, it.startedAt.toInstant(), it.succeeded, it.error) },
            )
        }
    }

    private companion object {
        const val RUNS_PER_TASK = 10
        val RETENTION: Duration = Duration.ofDays(30)
    }
}
