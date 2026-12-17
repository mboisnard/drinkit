---
title: "032. Run the recurring tasks with db-scheduler behind an annotation"
description: "A method annotated @Recurring runs on a cron or a fixed delay, on one instance at a time, through db-scheduler and one PostgreSQL table, so that a purge or an erasure needs neither a write to ride on nor a database extension."
navigation:
  title: "032 · Recurring tasks"
status: accepted
date: 2026-12-17
explainedIn:
  title: Scheduler starter
  to: /en/reference/resources/tech-starters/scheduler-starter
---

The backend runs its recurring tasks, such as purges and the erasure of deleted accounts, through the
[scheduler starter](/en/reference/resources/tech-starters/scheduler-starter): a method annotated `@Recurring` runs on
one instance at a time, scheduled by db-scheduler in one PostgreSQL table, which its callers never see.

## Context

Until now each purge rode a write: taking an [idempotency key](019-run-requests-and-events-once-per-idempotency-key.md)
deleted the expired keys, and an upload the temporary files no use case kept, which [ADR
022](022-store-uploaded-files-as-temporary-until-a-use-case-keeps-them.md) left "until a scheduler runs it". A quiet
day purged nothing, and the erasure of an account 30 days after its deletion has no write to ride on.

The backend runs on several instances, which must not all run the same purge. A run missed during a deployment
should happen once afterwards, a failed one again, and an admin should see what ran and what failed. Spring Boot 4
has no persistent scheduler. Spring Session deletes its expired sessions on every instance, harmlessly at once.

## Decision

- `scheduler-starter` exposes one annotation, `@Recurring(name, cron or fixedDelay, description)`, on a method with
  no parameter. `fixedDelay` counts from the end of the last run. Every other class is internal, so that no task
imports db-scheduler.
- Behind it, db-scheduler 17.3 keeps the schedule in `drinkit_starters.scheduled_task`. Each instance polls it every
  10 seconds, and an optimistic lock lets one take a due task: its own tests run about 10,000 tasks a second on 4
  instances. A missed run happens once at the next start, and a failed one is retried 5 minutes later.
- The starter answers the tasks at `GET /admin/scheduled-tasks`, to `ROLE_ADMIN` only, with what db-scheduler keeps
  in its table, the next run, the instance running it and the failures in a row, and with the 10 last runs of each
  task. db-scheduler keeps no history, so the starter writes each run, with the class of its error, to
  `drinkit_starters.scheduled_task_run`, and forgets it after 30 days. The message of the error, which may name a
  user, stays in the logs. The frontend shows that list, read-only.
- A purge moves to a task when no write would trigger it reliably: the idempotency keys, the files never kept, the
  run history and the erasure of deleted accounts. A purge stays at its write when that write comes with every
  use and deletes a bounded batch: the sign-in codes, the rate limits and the remember-me logins of
  `security-starter`, and Spring Session's sessions.

## Consequences

- A purge or an erasure is one annotated method, and its test calls that method.
- A task must bear running twice: when an instance dies during a run, another one runs it again after 30 minutes
  without the heartbeat of the dead one, db-scheduler's default.
- Two instances never run a task at once, which the tests of the starter prove with two applications on one database.
- One-off tasks, such as a reminder at a given date, are not supported yet: db-scheduler offers them, the annotation
  does not.
- Moving to another scheduler rewrites the starter and its table, not the tasks, which only know the annotation.

## Alternatives

- **Quartz.** Rejected because it needs 11 tables, locks a row of `QRTZ_LOCKS` across the cluster for each trigger
  and expects the clocks within a second of each other. It offered calendars, misfire policies and the best-known API.
- **JobRunr.** Rejected because its dashboard and batches are in the paid Pro edition, the free one under LGPL-3.0.
  It offered a dashboard and background jobs from a lambda.
- **ShedLock with `@Scheduled`.** Rejected because it only prevents two runs at once: a run missed during a deployment
  never happens, and it keeps no trace of the last run. It offered the smallest change, one table and an annotation.
- **pg_cron.** Rejected because it runs SQL only: it can neither delete a file in the bucket nor call the application,
  the official PostgreSQL image lacks it, and a managed database installs it in one database after a restart. It
  offered tasks with no application running.
- **Purging at write, as before.** Rejected because nothing writes when a deleted account must be erased. It offered
  no new dependency.
- **db-scheduler-ui for the admin page.** Rejected because its screens and write actions sit outside the [design
  system](029-build-the-design-system-as-a-tokens-package-and-a-nuxt-layer-over-nuxt-ui.md). It offered a ready page.

## Sources

- [db-scheduler](https://github.com/kagkarlsson/db-scheduler), Gustav Karlsson, and its
  [performance tests](https://github.com/kagkarlsson/db-scheduler/blob/master/docs/performance.md)
- [Configure Clustering with JDBC-JobStore](https://www.quartz-scheduler.org/documentation/quartz-2.3.0/configuration/ConfigJDBCJobStoreClustering.html),
  Quartz
- [pg_cron](https://github.com/citusdata/pg_cron), Citus Data, the case for keeping the tasks in the database
