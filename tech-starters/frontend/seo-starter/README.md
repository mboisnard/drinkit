# SEO Starter

A frontend [tech starter](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/1.engineering/2.architecture/6.tech-starters.md)
that shows the public pages of an app to search engines, and keeps every other page, and every environment that is
not production, out of them. It adds [`@nuxtjs/seo`](https://nuxtseo.com/), the bundle of the Nuxt SEO modules, with
all of them enabled: robots, sitemap, schema.org, meta tags, Open Graph images, link checker, AI-ready content and
skew protection. The starter is a [Nuxt layer](https://nuxt.com/docs/guide/going-further/layers) that extends
[`nuxt-starter`](../nuxt-starter/README.md), published in the pnpm workspace as `@drinkit/seo-starter`.
[ADR 033](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/2.decisions/033-show-the-public-pages-to-search-engines-with-the-nuxt-seo-bundle.md)
records why.

## How it works

Two switches decide whether a search engine may index a page, and both start closed:

```mermaid
flowchart LR
    Request["GET /a-page"] --> Site{"NUXT_SITE_INDEXABLE=true?"}
    Site -- no --> Closed["robots.txt: Disallow: /<br/>every page: X-Robots-Tag noindex"]
    Site -- yes --> Page{"route rule robots: true?"}
    Page -- no --> Noindex["X-Robots-Tag: noindex<br/>out of the sitemap"]
    Page -- yes --> Indexed["indexable, in the sitemap<br/>of its language"]
```

- **The site.** A staging server runs with `NODE_ENV=production`, as production does, so the starter declares the site
  not indexable whatever the environment, and only `NUXT_SITE_INDEXABLE=true` opens it.
- **The page.** The starter gives every page the route rule `robots: false`, and the app opens each public page with
  `robots: true`. A page forgotten stays out of search engines.

The origin of the site, which `robots.txt`, the sitemap and the canonical URLs name, is the base URL of
[`i18n-starter`](../i18n-starter/README.md), read at runtime, so that one build serves every environment. The
canonical URL, the `hreflang` links and `og:locale` come from `i18n-starter` too.

A broken internal link fails a build of its own: with `NUXT_SEO_LINK_CHECK=true`, the starter prerenders the pages a
visitor reaches from `/` into `node_modules/.cache/nuxt/link-check`, then fails when the link checker reports any
issue. A page an app closes to visitors redirects them rather than answering 404, which the checker reports as a
warning only, so warnings fail too. The build the app ships prerenders nothing.

## Usage

The app depends on `@drinkit/seo-starter` as `workspace:*`, lists it in its `extends`, then names its site and opens
its public pages, in each language:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  extends: ['@drinkit/nuxt-starter', '@drinkit/seo-starter'],
  site: { name: 'DrinkIt' },
  routeRules: {
    '/': { robots: true },
    '/fr': { robots: true },
  },
  // The publisher of the site, under the name of the site
  schemaOrg: { identity: 'Organization' },
});
```

A page sets its description with `useSeoMeta`, adds its structured data with `useSchemaOrg`, and its Open Graph image
with `defineOgImage('Default', { title, description })`, the template of the starter, which takes its texts already
translated. Each module keeps its own key in `nuxt.config.ts`, as the [Nuxt SEO documentation](https://nuxtseo.com/docs)
describes. The link check runs from a script of the app, which starts a backend that knows no one, as the
`check:links` script of `drinkit-frontend` does.

## Configuration

| Environment variable | What it sets | Default |
|---|---|---|
| `NUXT_SITE_INDEXABLE` | `true` opens the site to search engines: set it in production only | closed |
| `NUXT_PUBLIC_I18N_BASE_URL` | The origin of the site, from `i18n-starter` | the `i18n.baseUrl` of the app |
| `NUXT_APP_SECRET` | Signs the URLs of the Open Graph images, 32 characters or more: without it they answer 500 | none |
| `NUXT_SEO_LINK_CHECK` | `true` turns a build into the link check, whose output nobody serves | off |

## Tests

The UI tests of `drinkit-frontend` build the app as in production and read what a crawler reads: `robots.txt`, the
sitemaps, the robots header of a page, the head and the structured data of `/`, and the markdown copy of a private
page. `search-engines.test.ts` reads a site left closed, `indexed-pages.test.ts` builds the app once more with
`NUXT_SITE_INDEXABLE=true`. The link check proves itself on every CI run.

## Limits

- `check:links` checks the pages a visitor reaches, not the links only a member sees.
- The Open Graph images are cached in memory, and lost when the server restarts.
- `nuxt-skew-protection` warns a tab of a new deployment, but keeps no asset of past builds: that needs a store every
  deployment shares, such as Redis in its `storage`, and `bundleAssets: true` once the app is deployed.
- `nuxt-ai-ready` serves a markdown copy of every page, `/cellars.md` for `/cellars`. A page that needs an account
  answers its member only, uncached and `noindex`, as the page itself does.
