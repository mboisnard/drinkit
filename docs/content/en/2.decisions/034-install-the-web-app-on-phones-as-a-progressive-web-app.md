---
title: "034. Install the web app on phones as a progressive web app"
description: "A pwa-starter layer makes the Nuxt app installable through @vite-pwa/nuxt, whose worker caches an offline page and no data of a user, so that one frontend serves the phone and the desktop."
navigation:
  title: "034 · Progressive web app"
status: accepted
date: 2026-12-24
explainedIn:
  title: Frontend architecture
  to: /en/engineering/architecture/frontend-architecture
---

A cellar is often checked from a phone, and one frontend serves the phone and the desktop: the browser installs the Nuxt
app on the home screen as a progressive web app, through a `pwa-starter` layer. Without network the installed app shows
an offline page, and nothing of the user's cellar.

## Context

A cellar sometimes has no network. The Nuxt app renders its pages on the server for a signed-in user and marks them
`no-store`. Its session is a cookie, as [ADR 012](012-keep-sessions-in-postgresql.md) records.

Installing needs a web app manifest, and answering without network a service worker. A worker that caches pages or API
answers would show the data of one user to the next one on the same browser.

A browser keeps one worker per scope, and `nuxt-skew-protection`, part of the bundle of
[ADR 033](033-show-the-public-pages-to-search-engines-with-the-nuxt-seo-bundle.md), registers its own on the whole
app, to follow the scripts each tab has loaded. The module skips that registration only when the app has a PWA module it
knows, such as `@vite-pwa/nuxt`.

## Decision

- `pwa-starter` adds `@vite-pwa/nuxt` 2.0, whose worker Workbox generates at build.
- The worker sends every page to the network, and answers with an offline page only when the network fails. It caches
  no page and no API answer.
- The offline page is a static file built from the translations, in every language of the app. A page of the Nuxt app
  cannot take its place: the app picks the page to start from the address, which is the one the user asked for.
- A new worker waits for the last tab to close. Taking over at once would reload a page someone is typing in.
- The installed app opens on the cellars, not on the home page written for a visitor.

## Consequences

- There is no second frontend to write and no store to publish to. The server renders each page, so an installed app
  opens on its current version.
- On iOS, no browser offers the installation: the user goes through the Share menu, whose steps the app shows.
- Without network, the user reads that they are offline and nothing of their cellar. Showing it needs a copy of
  their data, with rules of its own.
- Version 2 of the module came out in November 2026 and one person writes most of it. Its defaults suit a static site:
  on an app rendered on the server the worker fails to start, and nothing says so but the UI tests.
- `nuxt-skew-protection` no longer knows which scripts a tab has loaded. No code of DrinkIt used that list.

## Alternatives

- **A native app with Flutter.** Rejected because it is a second frontend to write, and it needs a sign-in without
  cookies. It offered a place in the stores, and work in the background on iOS.
- **A worker written by hand.** Rejected because showing the cellar offline will need a cache of the app's files, with
  versions and updates that Workbox already handles. It offered about fifteen lines and no dependency.
- **A manifest alone.** Rejected because the browser then shows its own error page without network. It offered an
  installable app with no worker.

## Sources

- [Install criteria](https://web.dev/articles/install-criteria), web.dev
- [`@vite-pwa/nuxt`](https://github.com/vite-pwa/nuxt), Vite PWA
- [iOS PWA compatibility](https://firt.dev/notes/pwa-ios/), Maximiliano Firtman, on what Safari leaves out
