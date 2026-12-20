---
title: "033. Show the public pages to search engines with the Nuxt SEO bundle"
description: "A seo-starter layer adds the @nuxtjs/seo bundle with all its modules, keeps every page out of search engines until the app opens it, and opens a site only when its environment says it is production, so that DrinkIt follows the conventions of the Nuxt ecosystem rather than its own."
navigation:
  title: "033 · SEO with Nuxt SEO"
status: accepted
date: 2026-12-20
explainedIn:
  title: Frontend architecture
  to: /en/engineering/architecture/frontend-architecture
---

DrinkIt shows its public pages to search engines through `@nuxtjs/seo`, the bundle of the Nuxt SEO modules, all of
them enabled, in a `seo-starter` layer. Every page stays out of the index until the app opens it, and a site opens
only when its environment declares itself production: a staging site or a member's page never leaks into a search
engine.

## Context

[ADR 023](023-render-the-frontend-with-nuxt-on-tech-starters-in-a-pnpm-workspace.md) renders the app on the server
so that its public pages can be indexed, yet nothing set their robots rules, sitemap or structured data, and the
app's `robots.txt` let every crawler read every page. A staging server runs with `NODE_ENV=production` like
production, so that variable cannot tell them apart. A page of the app that declares no access is closed to
visitors, whom the app sends to the sign-in page: a link to a page that does not exist therefore redirects instead
of answering 404.

The Nuxt SEO modules cover robots, the sitemap, schema.org, the meta tags, Open Graph images, a link checker, the
`llms.txt` and markdown copies AI crawlers read, and the skew between two deployments. They read one site
configuration and know `@nuxtjs/i18n`. In December 2026, `@nuxtjs/seo` 6.2 bundles them under the MIT licence for
Nuxt 4.6 and later.

## Decision

- `seo-starter` adds `@nuxtjs/seo` 6.2 with every module it bundles, and `@takumi-rs/core` to render the Open Graph
  images. The app configures each module under its own key, such as `schemaOrg`, rather than writing its own.
- The starter declares the site not indexable, and every page `robots: false`. A deployment opens the site with
  `NUXT_SITE_INDEXABLE=true`, and the app opens each public page, in each language, with a route rule. A page left
  closed answers `X-Robots-Tag: noindex` and stays out of the sitemap.
- The origin of the site is the base URL the app already sets per environment for its languages, read at runtime.
- A broken internal link fails a build of its own, `check:links`, which prerenders the pages a visitor reaches
  against a backend that knows no one, and fails on any issue the link checker reports, its warnings included,
  since a missing page shows as a redirect to the sign-in page. The build the app ships prerenders nothing.
- The app does not use the MCP server, the SQLite index or the runtime indexing of `nuxt-ai-ready`.

## Consequences

- A new page is out of search engines until someone opens it, so a forgotten route rule hides a page, never leaks
  one.
- Each module follows its documentation, and a Renovate bump of the bundle brings the modules together.
- The bundle adds nine modules to every build, with a native renderer of about 8 MB in the server output.
- `nuxt-skew-protection` keeps no asset of past builds until a deployment gives it a store every build shares: in
  `node_modules`, the parallel builds of the tests corrupted it.
- `nuxt-ai-ready` serves a markdown copy of any page: one that needs an account answers its member only, as the page
  does, uncached and `noindex`.
- Production needs three variables, `NUXT_PUBLIC_I18N_BASE_URL`, `NUXT_SITE_INDEXABLE` and `NUXT_APP_SECRET`, which
  signs the URLs of the Open Graph images.
- `check:links` is one build more in CI, and it checks only the pages a visitor reaches.

## Alternatives

- **The modules one by one.** Rejected because the bundle is what the Nuxt SEO documentation installs, and picking
  modules is a choice to revisit at each release. It offered fewer modules in the build.
- **Hand-written meta tags, `robots.txt` and sitemap.** Rejected because the sitemap, its languages and the robots
  headers of each route are what the modules already keep in step. It offered no dependency.
- **Indexable by default outside known staging names.** Rejected because an environment that forgets its variable
  would be indexed. It offered one variable less in production.

## Sources

- [Nuxt SEO](https://nuxtseo.com/docs/nuxt-seo/getting-started/introduction), Harlan Wilton
- [Block search indexing with noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing), Google Search Central
- [robots.txt is not a privacy tool](https://developers.google.com/search/docs/crawling-indexing/robots/intro), Google Search Central, on why a page is kept out of the index by `noindex` rather than by `robots.txt`
