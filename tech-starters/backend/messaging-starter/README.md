# Messaging Starter

A [tech starter](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/1.engineering/2.architecture/6.tech-starters.md)
that carries [platform events](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/1.engineering/3.domain/2.platform-events.md),
facts such as "a sign-in code was requested", from the code that publishes them to the handlers that react. A
handler runs after the commit, on a thread of its own, and again after a growing wait when it fails. The events
travel as Spring application events today, and a broker can replace them without changing a handler, as
[ADR 006](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/2.decisions/006-carry-platform-events-through-an-abstraction.md)
records.

```mermaid
flowchart LR
    UseCase[Use case] --> Publisher[PlatformEventPublisher]
    Publisher -->|after the commit| SpringEvents[Spring application events]
    SpringEvents --> Handler["@PlatformEventHandler method"]
```

## How it works

A handler gets the event once the transaction commits, never when it rolls back, and again after a growing wait each
time it fails:

```mermaid
sequenceDiagram
    participant UseCase as Use case, in a transaction
    participant Publisher as PlatformEventPublisher
    participant Handler as @PlatformEventHandler
    UseCase->>Publisher: publish(event)
    Publisher-->>UseCase: returns at once
    alt the transaction commits
        Publisher->>Handler: the event, on a thread of its own, after the handler's delay
        Handler--xPublisher: fails
        Publisher->>Handler: again after retry.delay, then twice as long, up to maxAttempts in all
        Note over Handler: after the last failed attempt, the event is logged and given up
    else the transaction rolls back
        Note over Publisher,Handler: no handler runs
    end
```

## Usage

A module declares the starter in its build file:

```kotlin
dependencies {
    implementation(project(":messaging-starter"))
}
```

```kotlin
platformEventPublisher.publish(SendEmail(email))

internal class SmtpEmailDelivery(private val mailSender: JavaMailSender) {

    @PlatformEventHandler("mail.delivery.queue", idempotent = true)
    fun deliver(command: SendEmail) { … }
}
```

- **An event** carries ids and facts, never an entity, which would be stale by the time the handler runs.
- **The `name` of a handler** is the queue a broker would create for it.
- **`maxAttempts`** counts every attempt, 3 by default, and **`delay`** waits that many milliseconds after the
  commit.
- **`idempotent = true`** runs the handler once per key of its event, through the
  [idempotency starter](https://github.com/mboisnard/drinkit/blob/master/tech-starters/backend/idempotency-starter/README.md),
  and **`idempotencyKey`** reads that key from the event instead, as `#event.orderId`. An event carries a key derived
  from the one of the request or the event that published it, so a replay of either publishes it under the same key.
- **Each attempt** is a `platform.event.handler` observation tagged with the `handler` name: a timer, and a span in the
  trace of the request or the handler that published the event, so the handler's logs carry its `traceId`.
- **`exchange` and `oneQueuePerInstance`** are read by a broker implementation and ignored by Spring events, as
  [platform events](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/1.engineering/3.domain/2.platform-events.md)
  explains.
- **The application refuses to start** on a handler that takes anything but one platform event, or reuses a `name`,
  or sets `maxAttempts` below 1 or a negative `delay`, or combines `oneQueuePerInstance` with a `delay` or with
  `idempotent`, or sets an `idempotencyKey` without `idempotent = true`, or is idempotent where the application has no
  `Idempotency` bean.

## Configuration

| Property | Default | Environment variable |
|---|---|---|
| `starters.messaging.enabled` | `true`, `false` registers no publisher and calls no handler | `STARTERS_MESSAGING_ENABLED` |
| `starters.messaging.retry.delay` | `30s`, doubled at each retry up to one hour | `STARTERS_MESSAGING_RETRY_DELAY` |
| `starters.messaging.retry.exponential-backoff` | `true`, `false` keeps the delay the same | `STARTERS_MESSAGING_RETRY_EXPONENTIALBACKOFF` |

## Tests

`SpyPlatformEventPublisher`, from `testFixtures(project(":messaging-starter"))`, records what a use case publishes:

```kotlin
spyEventPublisher.countEventsOfType(SendEmail::class) shouldBe 1
```

## Limits

- Delivery is at least once and in no set order, so a handler is idempotent: by its nature, such as an update to a
  value, or with `idempotent = true`.
- An event still waiting when the application stops is lost: the events live in the memory of the process.
- An event published outside a transaction goes to its handlers at once.
