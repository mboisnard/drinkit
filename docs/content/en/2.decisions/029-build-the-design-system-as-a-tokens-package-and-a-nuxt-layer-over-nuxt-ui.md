---
title: "029. Build the design system as a tokens package and a Nuxt layer over Nuxt UI"
description: "The design system lives in design-system/ as @drinkit/design-tokens and the Nuxt layer @drinkit/design-system, themes Nuxt UI rather than wrapping it, and sets the look, the fonts, the color modes, the texts and the CSP rule its features follow, since it speaks the words of the domain that a tech starter must not know."
navigation:
  title: "029 · Design system"
status: accepted
date: 2026-11-29
explainedIn:
  title: Frontend architecture
  to: /en/engineering/architecture/frontend-architecture
---

The design system of DrinkIt is two packages of the pnpm workspace under `design-system/`: `@drinkit/design-tokens`,
the tokens every surface reads, and `@drinkit/design-system`, a Nuxt layer that themes Nuxt UI and adds only the
components of the domain. It is no [tech starter](../1.engineering/2.architecture/6.tech-starters.md), because it speaks
the words of the domain, such as the drink families and the drinking statuses.

## Context

The Nuxt app runs Nuxt UI 4 and Tailwind 4 with no theme of its own: one provisional primary color in its CSS, and one
component in plain HTML. The documentation site has its own colors and fonts, and the emails will have theirs, so three
surfaces drift apart with nothing to share.

The components the app needs show a drink: its family, its drinking window, its price, its taste. Those words belong to
the domain, which [ADR 023](./023-render-the-frontend-with-nuxt-on-tech-starters-in-a-pnpm-workspace.md) keeps out of
the frontend tech starters. Nuxt UI already gives the primitives, such as a button, a modal or a form field, with their
keyboard behavior and an MCP server that agents query, and takes a theme at four levels, from the Tailwind theme down to
the `ui` prop of one instance.

The Content Security Policy of every page runs a script only when it carries the nonce of the response, and keeps every
fetch on the app's origin. Features of the design system ask for more: a script that applies the color mode before the
page paints, fonts, map tiles. One maintainer keeps the design system, so each of its rules has to be checked by a lint,
a test or a review rather than remembered.

## Decision

**Two packages.** `design-system/` at the root holds them, released together under one version.

- `@drinkit/design-tokens` holds the tokens in the DTCG format, in three tiers: primitives, the semantic tokens
  components use, and data tokens that color a datum such as a drink family. It builds them to a Tailwind
  `@theme static` for the apps and the site, to hex values for the MJML emails the backend sends, and to a `tokens.json` that
  coding agents read. It knows no framework.
- `@drinkit/design-system` is a Nuxt layer: the Nuxt UI theme built on those tokens, the drink icons, the `Dk*`
  components of the domain and their stories. An app extends it as it extends a starter.

**Nuxt UI is themed, never wrapped.** A style goes to the first level that can hold it: the `@theme static` of the
tokens, then the `ui` key of `app.config.ts`, then `UTheme` around a part of a page, then the `ui` prop of one instance.
A `Dk*` component exists only when it adds a datum, a scale or a state of the domain, such as a drinking window. No
`DkButton` wraps `UButton`, and no `Dk*` name repeats one of Nuxt UI.

**The look.** The direction named Cognac 2: a deep cognac accent on warm oak neutrals, Geist for the text and Geist Mono
for codes and vintages, and a dark theme designed for itself rather than inverted. Mobile is quick, desktop airy by
default and dense on request. A rating always shows out of 5, so that mine and the community's compare on one scale, a
critic's score out of 100 only as a quoted source. The 14 drink families, Rosé among them, are data tokens that color a
tile, an icon, a map marker or a chart, never a button or a text, so that a color always means a family.

**Topic colors.** Six muted hues, `topic.*` in the data tokens, each with a soft tile and an ink, color a section or a
topic: its tile, its icon and its eyebrow, as the sections of the documentation site. A topic color never names a drink
family, a state or an action, and never goes alone: its icon and its label carry the meaning.

**Semantic tokens only in a component.** A component reads the semantic tokens, never a raw color, a ramp shade such as
`bg-cognac-600`, or a hand-written duration or curve, since the contrast test of the tokens sees only the semantic
ones. Two lints refuse the rest, with no new dependency: `@drinkit/stylelint-config` in the CSS and the `<style>`
blocks, where `@apply` is refused too, and `drinkit/semantic-tokens-only`, a rule of `@drinkit/eslint-config`, in the
classes of a template, of a `ui` prop and of the files under `app/`. A surface with a palette of its own opts out of
both.

**Fonts.** The app serves Geist and Geist Mono from an npm package, never from Google Fonts, so no visitor's address
reaches a third party. The packages are `@fontsource-variable/geist` and `@fontsource-variable/geist-mono`, read by the
`npm` provider of `@nuxt/fonts`, the font module Nuxt UI brings, with every remote provider turned off: the build
copies the files from the installed package, and the module writes the fallback metrics that keep the page still while
the font loads.

**Color modes.** Light, dark or auto, chosen in the settings, through the color mode of Nuxt UI, whose inline script
carries the nonce of the response: the CSP gets no hash and no `'unsafe-inline'`. If that script cannot carry the nonce,
the app follows `prefers-color-scheme` alone, with no choice in the settings.

**Texts.** A `Dk*` component translates nothing: each visible text and each `aria-label` comes as a prop or a slot, and
a status as a key. The labels live in the app's catalog,
[ADR 026](./026-translate-from-one-icu-catalog-the-frontend-and-the-backend-share.md), and composables of the app hand them
to the components.

**The CSP rule.** `script-src` stays `'self'`, the nonce and `'strict-dynamic'`, never `'unsafe-inline'`,
`'unsafe-eval'` or a bare `https:`, so that an injected script never runs. Another directive, such as `connect-src`,
`img-src`, `font-src` or `worker-src`, opens to one named origin when a feature needs it, on a line of the
[policy of the security starter](https://github.com/mboisnard/drinkit/blob/master/tech-starters/frontend/security-starter/nuxt.config.ts)
commented with its reason, and the pull request that adds it goes through the [`security-reviewer`
agent](https://github.com/mboisnard/drinkit/blob/master/.claude/agents/security-reviewer.md). A library that Vite
bundles comes from `'self'` and changes nothing. Serving the fonts and the countries of the map from the app is a
choice of privacy and speed, not a limit of the CSP.

**Style attributes.** `style-src` keeps the nonce for every `style` element, and `style-src-attr` allows
`'unsafe-inline'`: the server writes `style` attributes that no nonce can sign, an empty one on each `@nuxt/icon` icon
drawn in `svg` mode and `pointer-events:none` on the value of a Reka UI Select, and the browser refuses them otherwise.
An attribute styles its own element only, runs no script, and loads only what `default-src` allows.

**The map.** The region map draws an SVG with `d3-geo`, in the colors of the theme, from the countries of Natural
Earth that `world-atlas` holds and the app serves, so it opens no directive. `d3-geo`, `topojson-client` and
`world-atlas` join the dependencies with the map.

**The token tool.** Terrazzo builds the tokens, as its spike showed on Terrazzo 2.10: a DTCG resolver whose `theme`
modifier gives the dark values, and its Tailwind plugin for the `@theme static` of the utilities. A plugin of the
package writes the rest from the same resolved tokens: the semantic variables in `:root` and in `.dark`, the class the
color mode of Nuxt UI sets, the hex of the emails and `tokens.json`. Terrazzo's Tailwind plugin can only repeat every
token in each theme, and its `a11y/min-contrast` rule reads only the default value of a token, so a test of the package
checks each contrast pair in light and in dark instead. Its token listing format, made for documentation tools, carries
neither the usage nor the contrast pairs that agents read in `tokens.json`.

**Storybook.** The stories run in Storybook 11 through `@storybook-vue/nuxt`, the framework of `@nuxtjs/storybook`,
as its spike showed on Storybook 10.6: each story renders in the Nuxt app of the layer, with its theme, its icons and its
color mode, which `@storybook/vue3-vite` would have to set up again by hand. In dev, Storybook runs in the Nuxt dev
server, and it sorts its sidebar while it indexes the stories, from the `storySorts` of its main config. `addon-vitest` runs each story as a test in
Chromium, and `addon-a11y` fails a story on any axe violation. A story imports a component by its path, since Nuxt
ignores the `*.stories.ts` files and leaves their `#components` unresolved, and the color mode reads in Storybook a
stand-in for the script the server writes into each page.

**Storybook as the documentation.** `addon-docs` gives each component a page: what it is for in DrinkIt, its props table
and each story with its code, under Introduction and Guidelines pages written in MDX. The props table reads the types
through `vue-component-meta`, in the docgen that Storybook 11 runs on its server, which finds a component by the import
its story's meta names: a story names the component itself, never an alias. The type-aware lint reads no `.vue` file, so
Nuxt writes a `*.vue` shim for it, while `vue-tsc` keeps reading the props. A docs page draws its first story in the
page, under the controls that drive it, and the others each in a frame, from the template `.storybook/DocsPage.mdx`.
Foundations hold the logo and its variants, SVGs of the layer that the site serves too. A Lint section holds the README
and the own rules of the ESLint and Stylelint configs, read from their meta and their config. The Nuxt UI components the
app uses have their page too, themed, in a section named Nuxt UI beside the `Dk*` ones: a contributor reads there which
component answers which need, whichever library it comes from. Their props table comes from the types of Nuxt UI, which
the compiler of TypeScript reads when Storybook starts, since its compiled components keep neither their types nor their
comments: each prop has its category, its control and a description.

**Storybook published with the site.** The docs job builds Storybook before the site, which serves it under
`/drinkit/storybook/` and writes, from its `index.json`, a page for each of its docs pages under a Design system tab. A
page shows the docs page of Storybook in a frame as tall as its content, with a link that opens it in Storybook, whose
logo leads back to the site. The site imports no component of the layer: it shows what Storybook built, and takes
its logo and its favicon from the SVGs of the layer.

**Read by an agent.** Claude reads the design system through the MCP server of Storybook, `addon-mcp`, which serves at
`/mcp` of the dev server the components manifest that Storybook 11 writes from its docgen: each component with its
description, its props, its slots and the code of each story. `build-storybook` writes the same manifest, published with
the site. The `nuxt-ui` MCP server of Nuxt UI gives the components of Nuxt UI, and the `design-system` skill sends an
agent to both and to the source of the tokens, so that it never writes a name from memory. The manifest takes the place
of a `DESIGN.md`, an `llms.txt` or a `components.json` that the design system would generate.

**Open until its spike.** The color mode waits for a timeboxed trial, and this ADR records its outcome: a test proves
that its script carries the nonce and raises no CSP violation, in light and in dark.

## Consequences

- The app, the site and the emails read one source of tokens, and a color changes in one file.
- A reader sees at a glance which section of the site a page belongs to, but a color no longer means a drink family
  only: its place, a tile with its icon and label, tells the two apart, and rosewood sits close to wine.
- An agent reads `tokens.json` and the props of a component instead of writing a token name from memory, and asks the
  Nuxt UI MCP server for the rest.
- The documentation, the accessibility and the upgrades of Nuxt UI reach every primitive as they are, since nothing
  wraps them. Its breaking changes reach the pages too.
- Two packages to keep in step, and a token change can break the app, the site and the emails at once.
- A page passes every text of a component as a prop, which makes its template longer, and the component renders in a
  story with no catalog.
- The color mode relies on Nuxt UI keeping the nonce on its script across upgrades, which the test of the spike watches.
- The build of Storybook copies the faces of Geist from the cache of `@nuxt/fonts`, a path a release of either can
  move.
- A new story has its page in the site without a line of Markdown, and the site builds only after Storybook.
- The controls of a docs page drive its first story only: the Story view of Storybook keeps them for the others.
- A page of documentation draws each story but the first in a frame of a fixed height: the Nuxt framework of Storybook
  shares one Nuxt app context across the stories of a page, which a plugin of the app reads.
- `Table` and `CommandPalette` of Nuxt UI stand in their story as a `DefineComponent` of their props: the slots Nuxt UI
  types for them fit no component type of Vue.
- Each origin a feature adds to the CSP costs a review, and the policy grows one commented line at a time.
- Any `style` attribute applies, one an injection writes included: it can restyle or hide its element, as a fake
  overlay would, but neither run a script nor read the page.
- Fonts and the countries of the map served by the app weigh on its build and its server.
- A raw value or a ramp in a component fails the lint, so each color a user sees went through the contrast test. The
  rule of our own matches the names of the Tailwind and Nuxt UI palettes, and a utility that a later Tailwind adds
  passes until the rule learns it.
- The lints read the classes, the `style` attributes and the CSS, not the value of a variable: a raw color in a
  constant that a `:style` reads passes, and the review catches it. A string of a script that reads like a class, such
  as `'text-white'` in a message, fails, and takes a disable comment with its reason.

## Alternatives

- **A frontend tech starter, `design-system-starter`.** Rejected because a starter knows no business word, and these
  components show drink families and statuses. It offered the conventions of ADR 023 as they are.
- **One package for the tokens and the layer.** Rejected because the emails, written by the backend, need the tokens
  without Nuxt. It offered one folder and one build.
- **A `Dk*` wrapper for every Nuxt UI component.** Rejected because each wrapper doubles an API to document and upgrade,
  and hides the Nuxt UI documentation from agents. It offered one place to import from, and a way to replace the library
  later.
- **Style Dictionary 5 for the tokens.** Not tried, because Terrazzo met each need of the spike. It offered the larger
  community of the two, and stays the fallback if Terrazzo stops following the DTCG format.
- **`@storybook/vue3-vite` with the Vite plugin of Nuxt UI.** Kept as the fallback, if the Nuxt framework lags behind
  Storybook. It offered a Storybook that starts no Nuxt, at the cost of the plugins, the aliases and the color mode
  of the layer.
- **Every story of a docs page drawn in the page, `inline: true`.** Rejected because 215 of the 289 stories of the 77
  pages showed an error instead of their component: each story's Nuxt app is the current one only until the next
  mounts, and `useColorMode()` or the locale head of `i18n-starter` read the wrong one. It offered the controls on every
  story, and no frame.
- **A second frame under each page, with the Story view and its controls.** Rejected because the page then drew its
  first story twice. It offered the controls without touching the docs page of Storybook.
- **A design system in Claude Design, synced with `/design-sync`.** Rejected because `/design-sync` reads React
  components, by a third-party account that the official pages do not contradict, while those of DrinkIt are Vue. The
  standalone Claude Design moves into Claude as an artifact on 2026-12-14. It offered the design system to designs drawn
  in Claude.
- **Stories that the site renders with `composeStories`.** Rejected for now because the site would import the
  components of the layer and run them in its own Nuxt app, which nothing has tried. It offered controls that change
  the story, and no frame.
- **A link from the site to Storybook only.** Rejected because Storybook would stay out of the search and the tabs of
  the site. It offered ten lines and no generated page.
- **Stories without `addon-docs`.** Rejected because a component would have no page saying when to use it, no props
  table and no code beside its stories. It offered one dependency fewer.
- **Geist from Google Fonts.** Rejected because each visit would send the visitor's address to Google. It offered
  nothing to install.
- **Vercel's `geist` package with an `@font-face` of our own.** Rejected because the fallback metrics would be written
  and kept by hand. It offered the package of Geist's authors.
- **`prefers-color-scheme` alone.** Kept only as the fallback, because the user could not pick a mode other than the
  system's. It offered no script near the CSP.
- **Stylelint alone for the semantic tokens.** Rejected because Stylelint reads no template, where most of the classes
  are written. It offered one tool and no rule to maintain.
- **`eslint-plugin-better-tailwindcss` for the classes.** Rejected for now because it adds a dependency whose
  `no-restricted-classes` refuses class names by pattern, as the rule of our own does. It offered a maintained parser
  of classes and rules such as `no-unknown-classes`, and stays the fallback if our rule grows past a few patterns.
- **`style-src-attr 'unsafe-hashes'` with the hash of each attribute.** Rejected because every Nuxt UI or Reka UI
  upgrade that writes another value would break the pages until its hash is added. It offered a policy that applies
  only the attributes known today.
- **No style attribute, pages without icons nor Select.** Rejected because the icons and the Select of the design
  system would stay out of the app. It offered the policy as it was.
- **MapLibre GL with PMTiles of the wine regions of the INAO.** Rejected because a cellar needs countries and pins the
  world over, not streets, and it took generated tiles, a handler for range requests, a worker loaded through a blob
  for the Cross-Origin-Embedder-Policy and a style rebuilt at each change of theme. It offered the wine regions of
  France as polygons, and a free pan and zoom.
- **Status colors for the sections.** Rejected because a success green or an error red means a state. It offered no
  new token.
- **Topic colors in the documentation site alone, past the lints.** Rejected because the colors would leave the one
  source and its contrast test. It offered the old hues with no token to keep.
- **A CSP that never opens, every service served by the app.** Rejected because it rules out a service that only its
  vendor serves, such as a payment form. It offered a policy no feature can loosen.

## Sources

- [Design Tokens Format Module](https://tr.designtokens.org/format/), W3C Design Tokens Community Group
- [Design system](https://ui.nuxt.com/docs/getting-started/theme/design-system), Nuxt UI
- [Storybook MCP](https://storybook.js.org/docs/ai/mcp/overview) and [Manifests](https://storybook.js.org/docs/ai/manifests), Storybook
- [Nuxt UI and AI](https://ui.nuxt.com/docs/getting-started/ai), Nuxt UI
- [Claude Design has moved into Claude](https://claude.com/changelog/claude-design-has-moved-into-claude), Anthropic
- [Mitigate cross-site scripting with a strict CSP](https://web.dev/articles/strict-csp), web.dev
