# Scheduler Starter

A [tech starter](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/1.engineering/2.architecture/6.tech-starters.md)
that runs a method on a schedule, on one instance of the backend at a time, however many run: a purge, a cleanup, an
erasure. It keeps its schedule in PostgreSQL through [db-scheduler](https://github.com/kagkarlsson/db-scheduler), as
[ADR 032](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/2.decisions/032-run-the-recurring-tasks-with-db-scheduler-behind-an-annotation.md)
explains, and shows the tasks to the admins.

## How it works

Every instance polls the table, and the first one to take a due task runs it:

```mermaid
sequenceDiagram
    participant A as Instance A
    participant DB as PostgreSQL
    participant B as Instance B
    A->>DB: takes the due task
    B->>DB: finds it taken, skips it
    A->>A: runs the method
    A->>DB: next run, and the run in the history
```

A run missed while every instance was down happens once at the next start. A run that throws is retried 5 minutes
later. The starter keeps each run for 30 days with the class of its error, whose message, which may name a user,
stays in the logs.

## Usage

```kotlin
dependencies {
    implementation(project(":scheduler-starter"))
}
```

```kotlin
@Component
class ExpiredLinks(private val links: Links, private val clock: Clock) {

    @Recurring(name = "forget-expired-links", cron = "0 0 3 * * *", description = "Forgets the links past their end")
    fun run() = links.forgetEndedBefore(clock.instant())
}
```

- `cron` takes six fields, from the second, in the zone of the application's `Clock` bean. `fixedDelay` takes an
  ISO-8601 duration, such as `PT10M`, counted from the end of the last run. Either may be a `${…}` placeholder.
- The method takes no parameter, and the `name` is unique: the application fails at startup otherwise.
- `GET /admin/scheduled-tasks` answers, to `ROLE_ADMIN` only, each task with its schedule, its next run, the instance
  running it, its failures in a row and its 10 last runs. The frontend shows it
  at `/admin/scheduled-tasks`.

## Configuration

| Property | Default | Environment variable |
|---|---|---|
| `starters.scheduler.enabled` | `true`, `false` runs no task | `STARTERS_SCHEDULER_ENABLED` |
| `starters.scheduler.polling-interval` | `10s`, how often each instance looks for due tasks | `STARTERS_SCHEDULER_POLLINGINTERVAL` |

## Tests

A test calls the annotated method. A Spring test with no use for the tables sets `starters.scheduler.enabled=false`.

## Limits

- A task runs on a schedule only: a one-off task, such as a reminder at a given date, is not supported yet.
- A run whose instance is killed in the middle runs again once db-scheduler sees it dead, after 30 minutes without
  its heartbeat: the method must bear running twice.
- A renamed task leaves its old row, which db-scheduler deletes after 14 days.
