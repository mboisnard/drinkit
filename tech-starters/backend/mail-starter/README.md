# Mail Starter

A [tech starter](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/1.engineering/2.architecture/6.tech-starters.md)
that writes and sends the application's emails, such as a sign-in code. An adapter renders the content of an email
from the application's [MJML](https://mjml.io/) templates through `EmailTemplates`, and hands the email to
`EmailSender`, which queues it for an SMTP server or, when none is set, drops it with a warning.

```mermaid
flowchart LR
    Adapter[Adapter of the application] --> EmailSender
    EmailSender -->|spring.mail.host set| Queue["Queued as a platform event"]
    Queue --> Smtp[(SMTP server)]
    EmailSender -->|no host| Dropped["Dropped, with a warning"]
```

## How it works

`send` returns once the email is queued, without waiting for the mail server. Inside a transaction, the email is
queued once the transaction commits, and never when it rolls back. The starter delivers through the
[messaging starter](https://github.com/mboisnard/drinkit/blob/master/tech-starters/backend/messaging-starter/README.md),
which comes with it: with `starters.messaging.enabled=false` and a mail server set, the application refuses to start.
The delivery also needs an `Idempotency` bean: the
[idempotency starter](https://github.com/mboisnard/drinkit/blob/master/tech-starters/backend/idempotency-starter/README.md)
with PostgreSQL, or `inMemoryIdempotency()` in tests.

```mermaid
sequenceDiagram
    participant Caller
    participant EmailSender
    participant Delivery
    participant Smtp as SMTP server
    Caller->>EmailSender: send(email)
    EmailSender-->>Caller: returns, the email queued after the commit
    EmailSender->>Delivery: the email, on a thread of its own
    Delivery->>Smtp: the email
    alt the server takes it
        Smtp-->>Delivery: 250
    else the server refuses it, a 4xx or 5xx code or no answer
        Smtp-->>Delivery: refused
        Note over Delivery: WARN with the subject and the failure, then a new attempt after the retry waits
        Note over Delivery: after the last attempt, ERROR naming the delivery, never the content
    end
```

Each email is retried on its own, with the `starters.messaging.retry.*` waits, three attempts in all.
No log line holds the content of an email. The failure of an attempt is logged whole, as the mail server words it:
its message can name an address the server refused.

## Usage

A module declares the starter in its build file:

```kotlin
dependencies {
    implementation(project(":mail-starter"))
}
```

```kotlin
emailSender.send(
    Email(
        sender = Sender("contact@drinkit.com"),
        recipients = Recipients(setOf(Recipient("jane.doe@example.com"))),
        subject = Subject("Your DrinkIt sign-in code"),
        content = Content(text = "Your code is 731904", html = "<p>Your code is <b>731904</b></p>"),
    ),
)
```

An email with HTML leaves as `multipart/alternative`, its plain text beside the HTML for the mail clients that show
no HTML, and each image of `Content.inline` attached inline, which the HTML shows by its Content-ID.

- **With `spring.mail.host` set**, the email goes to that SMTP server, later and on another thread.
- **Without a host**, the starter warns at startup, then drops each email with a warning that names its subject,
  never its recipients or its content. The application starts without a mail server, and the logs say what it did
  not send.

The `dev` profile of the backend sends to the [Mailpit](https://mailpit.axllent.org/) of the local compose file, whose
web interface on `http://localhost:8025` shows each email.
[ADR 010](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/2.decisions/010-send-emails-over-smtp-to-a-server-chosen-per-environment.md)
records the SMTP server of each environment.

## Templates

`EmailTemplates.render(name, locale, valueOf)` gives the `Content` of an email from two files of the application,
`<name>.mjml` and `<name>.txt`, which live in its resources, never in the starter.
[ADR 031](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/2.decisions/031-write-the-emails-in-mjml-compiled-by-mjml4j-at-their-first-rendering.md)
records why they are compiled on the JVM rather than by the `mjml` npm package.

```mermaid
flowchart LR
    Mjml["signInCode.mjml<br/>and its partials"] -->|mjml4j, once per name and language| Html[HTML]
    Txt[signInCode.txt] --> Text[Plain text]
    Html --> Fill["{{placeholder}} filled by valueOf"]
    Text --> Fill
    Fill --> Content
```

- **Compiled once.** The first rendering of a template compiles its MJML with
  [mjml4j](https://github.com/digitalfondue/mjml4j), a Java port of MJML, and keeps the HTML for each language: no
  Node on the server, and no compilation per email. `<mj-include path="./layout/head.mjml" />` takes a partial
  relative to the file that includes it.
- **Strict.** A missing template, a missing partial and a tag MJML does not know, such as `<mj-txt>`, fail the
  rendering, where mjml4j alone would leave a comment or copy the tag. A test that renders each template of the
  application therefore fails the build before an email breaks in production.
- **Placeholders.** Each `{{name}}` of the HTML and of the text takes the value `valueOf(name)` returns: escaped in
  the HTML, as it is in the text. The application decides what a name means, a value of its use case or a key of its
  translations, so that one compiled template serves every language.
- **Images.** An image the HTML shows as `src="cid:logo.png"` comes from the same folder, attached inline: the email
  needs no public URL.

The practices the templates follow, so that an email reads well in every mail client:

- One `.mjml` per email, and the layout in partials that each email includes rather than copies.
- Only `mj-*` components, no hand-written table. The attributes come from `<mj-attributes>` and `mj-class` in the
  head, never a color written in a template.
- One column, 600 pixels wide, an `mj-preview` for the line the inbox shows, and fonts that fall back to those of
  the system: Gmail and Outlook load no web font. Never Roboto, Open Sans, Lato or Ubuntu, which MJML imports from
  Google Fonts, telling Google who opens the email.
- Images in PNG with an `alt`, never in SVG, which Gmail and Outlook do not show.
- A placeholder in a text only, never in the structure, and no logic: no condition, no loop.
- A `.txt` written by hand, rather than the HTML stripped of its tags.
- The light theme only, contrasted enough to survive the dark mode a mail client applies by itself.
- Checked in Mailpit, whose "HTML Check" tab lists the mail clients that support each tag.

## Configuration

| Property | Default | Environment variable |
|---|---|---|
| `starters.mail.enabled` | `true`, `false` registers no `EmailSender` and no `EmailTemplates` | `STARTERS_MAIL_ENABLED` |
| `starters.mail.templates.location` | `classpath:mail/`, the folder of the templates | `STARTERS_MAIL_TEMPLATES_LOCATION` |
| `spring.mail.host` | None, required in production: without it, emails are dropped | `SPRING_MAIL_HOST` |
| `spring.mail.username` | None, required in production | `SPRING_MAIL_USERNAME` |
| `spring.mail.password` | None, required in production | `SPRING_MAIL_PASSWORD` |
| `spring.mail.port` | `587`, with STARTTLS | `SPRING_MAIL_PORT` |
| `spring.mail.properties.mail.smtp.timeout`, with `connectiontimeout` and `writetimeout` | `5000` milliseconds each | `SPRING_MAIL_PROPERTIES_MAIL_SMTP_TIMEOUT` |

## Tests

From `testFixtures(project(":mail-starter"))`, `SpyEmailSender` records the emails an adapter sends, and
`mjmlEmailTemplates()` renders the templates of the application's classpath, and
`@MailpitIntegrationTest` starts [Mailpit](https://mailpit.axllent.org/), an SMTP server in Docker, for a real send.
`Mailpit.refuseRecipients(451)` makes it refuse every recipient with that code, until `acceptAll()` or the next test.

## Limits

- A refusal for good, such as `550` for an unknown recipient, is retried like a temporary one, to the last attempt.
- An email waiting for its delivery or for its next attempt lives in memory: a restart loses it.
- Each email is delivered once per event. An email held past the 5 minute lease of the idempotency starter, by a
  slow mail server, may leave twice.
