---
title: "031. Write the emails in MJML, compiled by mjml4j at their first rendering"
description: "Each email is an MJML template of the application, compiled on the JVM by mjml4j once per language, then filled with its translated texts and its values at each send, so that the backend needs no Node and one template serves every language."
navigation:
  title: "031 · Emails in MJML"
status: accepted
date: 2026-12-12
explainedIn:
  title: Mail starter
  to: /en/reference/resources/tech-starters/mail-starter
---

Each email is an MJML template of the application, beside a plain-text one. The mail starter compiles it with mjml4j,
a Java port of MJML, at its first rendering, keeps the HTML for each language, and fills its placeholders at each
send. The backend therefore builds and runs without Node, and one template serves every language.

## Context

[ADR 010](010-send-emails-over-smtp-to-a-server-chosen-per-environment.md) keeps the templates in the code, as HTML
compiled from MJML, so that a provider is replaced through `spring.mail.*` alone. MJML turns a few components into the
nested tables and inline styles that Gmail and Outlook render. Its reference compiler is an npm package, while the
backend builds with Gradle alone and its CI lane installs no Node.

[ADR 026](026-translate-from-one-icu-catalog-the-frontend-and-the-backend-share.md) has the domain send a notification
as keys, values and a language, which the channel translates last. A template compiled once per language at build
time would multiply the files by the languages, and still need its values at send time.
[ADR 029](029-build-the-design-system-as-a-tokens-package-and-a-nuxt-layer-over-nuxt-ui.md) builds the tokens for the
emails too, but in a `dist/` folder that only pnpm writes.

## Decision

- **Templates in the application.** `drinkit-infra` holds `mail/<kind>.mjml` and `mail/<kind>.txt`, named after the
  kind of the notification, and a layout in partials that each email includes. The domain names the kind only: the
  email channel picks the template, the subject and the texts.
- **Compiled on the JVM, once.** `EmailTemplates` of the mail starter compiles a template with mjml4j at its first
  rendering in a language, the language of its `<html lang>`, and keeps the HTML. A missing file and a tag MJML does
  not know fail the rendering, and a test renders each template in each language of the catalog, so that a broken
  template fails the build.
- **Placeholders filled last.** A `{{name}}` is a value of the notification when it holds that name, such as
  `{{code}}`, otherwise the key `mail.<name>` of the catalog, translated in the language of the notification. A value
  is escaped in the HTML. The plain-text part is a `.txt` of its own, with the same placeholders.
- **The design system as an MJML partial.** The tokens package writes `email/theme.mjml`, the `<mj-attributes>` of
  the light theme, which is committed and which `drinkit-infra` copies with the PNG logo, so that no template writes
  a color. The test of the package fails while the committed file differs from the tokens.
- **The logo attached inline.** The HTML shows it by its Content-ID, so that the emails need no public URL.

## Consequences

- The backend needs no Node, at build as at runtime, and a template change is tested by the Gradle build alone.
- mjml4j is a port by one maintainer, behind MJML's releases: a component it lacks, or renders differently, waits for
  it. The templates keep to the common components, section, column, text, image, divider and button.
- The first email of each kind and language after a start pays for the compilation of its template.
- A change to the tokens takes one more command, `pnpm --filter @drinkit/design-tokens email`, and a committed file
  the reviewer reads.
- The plain text is written by hand beside the MJML, and can drift from it: the template test checks only that both
  render.

## Alternatives

- **The `mjml` npm package at build, its HTML committed.** Rejected because every template change commits generated
  HTML, hundreds of lines of tables, and a check that it is fresh. It offered the reference compiler.
- **The `mjml` npm package run by Gradle.** Rejected because the backend build and its CI lane would install Node and
  the pnpm workspace. It offered the reference compiler and no generated file in git.
- **A template engine such as Thymeleaf, without MJML.** Rejected because the tables and inline styles that mail
  clients need would be written by hand. It offered one tool for the structure and the values.

## Sources

- [mjml4j](https://github.com/digitalfondue/mjml4j), digitalfondue
- [MJML documentation](https://documentation.mjml.io/), MJML
- [Can I email](https://www.caniemail.com/), the support of each HTML and CSS feature by mail client
