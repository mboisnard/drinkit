# SSE Starter

A [tech starter](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/1.engineering/2.architecture/6.tech-starters.md)
that pushes events from the server to the browser with
[Server-Sent Events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events). Each tab opens one stream,
and the application sends an event to a user, or to the session of a visitor who is not signed in, who gets it in
every tab open on the instance.

```mermaid
flowchart LR
    Code[Code of the application] -->|"send(userId or sessionId, name, payload)"| Api[ServerEvents]
    Api --> Events[Platform events]
    Events --> Starter[SSE starter]
    Browser -->|"GET /sse/event-stream"| Starter
    Starter -->|event of that name| Browser
```

## How it works

An event is queued as a platform event, after the commit of the transaction that sends it, and written with its id
to the streams of its recipient that the instance holds. A stream opens with an `init` event, whose id is the one of
the last event sent to its recipient: a tab whose last id differs missed an event while its stream was closed. A
comment every 30 seconds keeps a stream open through the proxies:

```mermaid
sequenceDiagram
    participant Tab as Browser tab
    participant Starter as SSE starter
    participant Events as Platform events
    participant App as Handler of the application
    Tab->>Starter: GET /sse/event-stream
    alt signed in, or a session the application opened
        Starter-->>Tab: 200, event init with the id of the last event sent to ada
    else a visitor without a session
        Starter-->>Tab: 204, EventSource stops asking
    end
    App->>Starter: send(ada, cellar-updated, payload)
    Starter->>Events: the event, after the commit
    Events->>Starter: the event
    Starter-->>Tab: event cellar-updated with its id, to every tab of ada
    Note over Starter,Tab: after 3 minutes, the starter closes the stream and the browser opens it again
```

Each opening of the stream is a request that keeps the session alive. A page therefore holds its stream only while
its tab is visible, so that the idle timeout of a session runs once nobody looks at the tab:

```mermaid
sequenceDiagram
    participant Page as Page of a tab
    participant Starter as SSE starter
    participant Session as Session of the user
    Page->>Starter: GET /sse/event-stream, the tab is visible
    Starter->>Session: a request, the idle timeout starts again
    Starter-->>Page: 200, the stream
    Page->>Page: reads its data through the API
    Note over Page,Starter: every 3 minutes, the stream closes and EventSource opens it again
    Page->>Starter: closes the stream, the tab is hidden
    Note over Session: no request, the session ends after 30 idle minutes
    Page->>Starter: GET /sse/event-stream, the tab is visible again
    alt the session is alive, or a remember-me cookie signs the user in again
        Starter-->>Page: 200, init: the page reads its data again if its id differs
    else the session has ended
        Starter-->>Page: 204, the next call of the API asks to sign in
    end
```

[ADR 015](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/2.decisions/015-push-server-events-over-sse-to-a-user-or-a-session.md)
records why a stream belongs to a user or a session, carries signals, follows the visibility of its tab, and comes with
its access rule.

## Usage

A module declares the starter in its build file:

```kotlin
dependencies {
    implementation(project(":sse-starter"))
}
```

The browser opens one stream per tab, under the context path of the application, while the tab is visible. It
listens to the events it needs by name, and reads its data again when `init` tells it missed one, since an event sent
while the stream was closed is lost. The frontend
[`sse-starter`](https://github.com/mboisnard/drinkit/blob/master/tech-starters/frontend/sse-starter/README.md)
does this for a Nuxt page:

```javascript
let events = null;
let lastEventId = null;

function openStream() {
  events = new EventSource('/drinkit/sse/event-stream');
  events.addEventListener('init', (event) => {
    if (lastEventId !== null && event.lastEventId !== lastEventId) refreshCellars();
    lastEventId = event.lastEventId;
  });
  events.addEventListener('cellar-updated', (event) => {
    lastEventId = event.lastEventId;
    refreshCellar(JSON.parse(event.data).cellarId);
  });
}

document.addEventListener('visibilitychange', () => {
  events?.close();
  if (!document.hidden) openStream();
});
if (!document.hidden) openStream();
```

The application sends an event to a user from a handler or an adapter, never from the domain, which calls a port of
its own:

```kotlin
serverEvents.send(userId = owner.id, eventName = "cellar-updated", payload = mapOf("cellarId" to cellarId))
serverEvents.sendToSession(sessionId = session.id, eventName = "price-changed", payload = mapOf("bottleId" to id))
```

- The stream of a signed-in user gets the events sent to that user. The stream of a visitor gets those sent to the
  session the application opened for the visitor, and a visitor without one gets 204, which tells `EventSource` to stop
  asking: the page opens the stream again once a call of the application has opened the session, and again after the
  sign-in, which renews the session id.
- The payload is written as JSON. It says what changed, never personal data, and the page reads the data again
  through the API: an event sent while a tab reconnects is lost.
- Each instance keeps the id of the last event sent to each recipient for an hour, in the `sse-last-event-ids` cache
  of [`cache-starter`](https://github.com/mboisnard/drinkit/blob/master/tech-starters/backend/cache-starter/README.md),
  since it gets every event. A recipient no event reached yet gets an id of its own, and an entry the cache lost gives
  a new one: the tab reads its data once more, never misses an event. `init` opens every stream, so `ServerEvents`
  refuses it as the name of an event.
- With `security-starter`, the starter opens the stream to anyone, and each caller gets their own events only. An
  application bean named `serverEventsAccessRules` replaces that rule:

```kotlin
@Bean
fun serverEventsAccessRules() = endpointRules {
    authorize(HttpMethod.GET, "/sse/event-stream", authenticated)
}
```

- `EndpointRulesCoverage` of `security-starter` applies this rule beside the application's, so the stream needs no
  line in the application's coverage test.
- When the application stops, the starter closes every stream, and the browser opens it again on another instance.

## Configuration

| Property | Default | Environment variable |
|---|---|---|
| `starters.sse.enabled` | `true`, `false` registers no `ServerEvents` and serves no stream | `STARTERS_SSE_ENABLED` |
| `starters.sse.timeout` | `3m`, kept under the idle timeout of the proxies in front of the application | `STARTERS_SSE_TIMEOUT` |
| `starters.sse.heartbeat` | `30s` between two comments on each stream, shorter than the timeout | `STARTERS_SSE_HEARTBEAT` |
| `starters.sse.max-streams` | `5` per user or session, one more closes the oldest | `STARTERS_SSE_MAXSTREAMS` |
| `starters.cache.ttl.sse-last-event-ids` | `1h` that an instance keeps the last event id of a recipient | `SPRING_APPLICATION_JSON`, as [`cache-starter`](https://github.com/mboisnard/drinkit/blob/master/tech-starters/backend/cache-starter/README.md#limits) says |

## Tests

`SpyServerEvents`, from `testFixtures(project(":sse-starter"))`, records what the code under test sends, and refuses
the event names the real sender refuses:

```kotlin
val serverEvents = SpyServerEvents()
// the code under test sends
serverEvents.sentTo("ada-id").single().eventName shouldBe "cellar-updated"
```

## Limits

- An event reaches only the streams of the instance that published it, since the
  [platform events](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/1.engineering/3.domain/2.platform-events.md)
  travel inside the process. A broker would deliver it to every instance.
- Each instance gives a recipient no event reached yet an id of its own, and the cache keeps an id for an hour: a tab
  that opens its stream again on another instance with no event in between, or after an hour, reads its data once
  more. A cache shared between instances, such as Redis, removes the first case.
- A visible tab left alone keeps its session alive until its absolute timeout, as each opening of the stream counts
  as activity.
- A signed-in tab keeps its stream until the stream times out, even after a sign out or a revocation: the events
  it gets meanwhile are signals, whose data the API no longer serves to that tab.

## Sources

- [Server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html), WHATWG HTML: processing
  model and 204 (9.2.3), interpreting an event stream (9.2.6), a comment as heartbeat (9.2.7)
