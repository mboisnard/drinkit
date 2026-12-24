# Design system

The Nuxt layer that gives a DrinkIt app its look: Nuxt UI themed with the
[design tokens](../design-tokens/README.md), and Geist and Geist Mono, which the app serves from its own origin through
the layer. It is no tech starter, since its components will speak the words of the domain:
[ADR 029](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/2.decisions/029-build-the-design-system-as-a-tokens-package-and-a-nuxt-layer-over-nuxt-ui.md)
records why.

## How it works

- **Nuxt UI.** The layer registers the module, and its stylesheet imports Tailwind, Nuxt UI, then the `theme.css` of
  the tokens. The tokens declare each variable Nuxt UI reads, `--ui-primary` or `--ui-bg`, outside any cascade layer,
  so they win over the defaults of Nuxt UI, in light and in dark. No `app.config.ts` sets `ui.colors`: those colors
  only feed the shade utilities, such as `bg-primary-500`, which the lint refuses in a component. The `app.config.ts`
  of the layer gives the `soft` and `subtle` variants of a primary or secondary button, badge or alert the soft pairs
  of the tokens, and an alert's description its full opacity: the defaults of Nuxt UI fall under 4.5:1 there in light.
  A component of Nuxt UI that gets its story gets the same mapping when its tonal variants fail the check.
- **Fonts.** `@nuxt/fonts` copies the WOFF2 files of the Fontsource packages of the layer into the build, asks no
  remote provider, and writes the fallback metrics that keep the page still while Geist loads. It looks for a package
  from the app's folder, where pnpm links none of a layer's packages, so the layer resolves them from its own.
- **Color mode.** Nuxt UI's color mode sets the `.dark` class of the tokens, from the system or from the user's choice
  kept in the `nuxt-color-mode` cookie, which the server reads to render the page in that choice. Its inline script
  runs before the page paints, so a dark page never flashes light, and `nuxt-security` gives it the nonce of the
  response, since its plugins run after every other. The pause of the transitions while the mode changes is off:
  Nuxt UI adds it as a style with no nonce, which the CSP refuses.

- **Icons.** `app/assets/icons/` holds the drink icons as the `i-drinkit-*` collection of Nuxt Icon, such as
  `i-drinkit-red-wine` or `i-drinkit-aroma-citrus`, drawn on the 24 px grid of Lucide with a 2 px stroke. Nuxt UI
  draws Lucide for the interface. The layer sets the `svg` mode, which writes each icon inline: the CSS mode would draw
  it as a mask and lose its liquid, the only fill. The outline takes the color of the text, and the liquid takes:
  - for a drink, the color of its family, which the page sets with `dk-fam-<family>`, such as `dk-fam-wine`, since a
    type does not tell its family;
  - for an aroma, a food or a reaction, its own `icon.*` token, at 30 %;
  - for an object, such as `i-drinkit-bottle`, the primary color.

  `dk-line` drops the liquid and draws the line of its surface instead, for print, a disabled state or a button.

- **Brand.** The layer serves `app/assets/brand/` at `/brand/`, and gives each page the favicon, the icon iOS puts on
  the home screen and the color of a phone's bar, the `ui.bg` token. The bar follows the light or dark mode of the
  system, not the one chosen in the app.
  `icon-*.png` are the mark of `logo.svg` on the light `ui.bg`, smaller in the icons a phone cuts to its own shape.
  After a change to `logo.svg` or to the token, draw them again from `app/assets/brand/`:

  ```bash
  rsvg-convert -b '#fbfaf8' -z 5.837 --page-width 192 --page-height 192 --left 8.45 --top 9.18 logo.svg -o icon-192.png
  rsvg-convert -b '#fbfaf8' -z 15.565 --page-width 512 --page-height 512 --left 22.53 --top 24.47 logo.svg -o icon-512.png
  rsvg-convert -b '#fbfaf8' -z 11.469 --page-width 512 --page-height 512 --left 83.97 --top 85.4 logo.svg -o icon-maskable-512.png
  rsvg-convert -b '#fbfaf8' -z 4.896 --page-width 180 --page-height 180 --left 16.56 --top 17.17 logo.svg -o icon-apple-touch-180.png
  ```

- **Map.** `DkRegionMap` draws its SVG with `d3-geo` from the countries of `world-atlas`, Natural Earth in the
  public domain, a file the app serves itself and fetches once a map shows. The Content Security Policy opens no
  origin and no visitor's address reaches a map service.
- **No text.** The layer translates nothing, and its lint refuses an import of `@drinkit/i18n-starter` or of vue-i18n:
  a `Dk` component takes each text it shows, an `aria-label` included, as a prop or a slot, which the app fills from
  its catalog, as [ADR 029](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/2.decisions/029-build-the-design-system-as-a-tokens-package-and-a-nuxt-layer-over-nuxt-ui.md)
  decides. It takes a word of the domain as a key instead, from the configurations of `app/config/`:
  - `@drinkit/design-system/config/vocabulary`: the drink families, the phases of a drinking window and the states of
    a bottle with their color and icon, the bottle formats in litres, the 14 allergens, the reactions, the kinds of
    alert, the three AI mentions and the fields of a bottle;
  - `@drinkit/design-system/config/scales`: the steps of each scale, the mentions of a label or the thresholds of a measure.
    `verified: false` marks thresholds that no source confirms yet, which a component shows only as an indication.

  The app names each word through its `useDesignSystemLabels()`, whose keys `drink.*`, `ai.*`, `reaction.*` and
  `alert.*` the type check holds to the catalog.

  `@drinkit/design-system/use-density` gives the Dk components below a page its density, `regular` on a phone or
  `compact` in a dense desktop list.

## Dk components

`app/components/` holds the `Dk` components, which Nuxt registers for an app that extends the layer. The `DrinkIt`
section of Storybook lists them, each with what it is for. A component has a folder of its own: its `.vue`, its story
and its props type in `types.ts`, apart from the `.vue`, which the type-aware lint of a story cannot read. Nuxt
registers only the `.vue`.

Each one draws a datum of the domain. It composes components of Nuxt UI, such as `UBadge` or `UPopover`, but never
wraps one under a name of its own, as a `DkBadge` would. It takes its texts as props or slots, and a gauge, such as a
scale or a timeline, is an image named by a sentence the app gives. The logic it shares with the app, such as
`segmentOf` or `drinkingWindowPhaseOf`, lives in `app/config/`, tested as functions.

## Usage

An app lists `@drinkit/design-system` in its `dependencies` as `workspace:*` and in the `extends` of its
`nuxt.config.ts`, then imports the components of Nuxt UI from `#components`. It holds no color and no font of its
own: a component reads the semantic tokens, as the lint checks.

## Stories

Storybook 11 renders the stories of `app/` in the Nuxt app of the layer, through `@storybook-vue/nuxt`. `pnpm --filter
@drinkit/design-system storybook` opens it on port 6006, themed with the tokens, with a toolbar for the light or dark
color mode and the mobile and desktop viewports, and the DrinkIt logo in its sidebar and its tab. `build-storybook`
writes it to `storybook-static/`, which the docs site publishes under `/drinkit/storybook/`, with a page for each docs
page under its Design system tab. It reads like the documentation of the design system:

- **Introduction** and **Guidelines**, two MDX pages of `app/stories/`: what the layer is, and which component answers
  which need.
- **Foundations**: the colors, the radius and elevation and the motion, read from `tokens.json` with what each one is
  for, the typography, the drink icons, the logo with its variants and its loader, SVGs of `app/assets/brand/` that
  the docs site serves too, beside `logo.png`, the logo of the emails, drawn from `logo.svg` at twice its size by
  `rsvg-convert -w 266 -h 60`, and `icon-*.png`, its mark on the page background for an installed app, and the rules
  of accessibility with the test that proves each.
- **DrinkIt**, by kind, in the order of the `storySorts` of `.storybook/main.ts`: a page per `Dk` component, with what
  it is for, its props table read from its types, a story per state, and one on a phone when the layout changes there.
  Its tag `beta` or `stable` says whether a screen of an app uses it yet, which the sidebar filters on.
- **Nuxt UI**, by kind, Actions, Forms, Navigation, Feedback, Display and Overlays: a page per component of Nuxt UI,
  themed by the tokens, from `addon-docs`, with what it is for in DrinkIt, its playground, its props table and a
  story per facet, variants, colors, sizes or states, each with its code, and a link to its page on ui.nuxt.com. The
  48 components a cellar app needs have their page; the marketing, dashboard, chat and editor ones wait for a screen
  that uses them.
- **Lint**: the README of `@drinkit/eslint-config` and of `@drinkit/stylelint-config`, and a page per rule of their own,
  read from the meta of the rule or from the config, so a rule changed changes its page.

An agent reads the components through `addon-mcp`, at `/mcp` of `pnpm storybook`, or without it the manifest
`manifests/components.json` that `build-storybook` writes and the docs site publishes: the `design-system` skill says
how.

A docs page follows `.storybook/DocsPage.mdx`: its first story drawn in the page, which the controls under it drive,
then the others, each in a frame of its own.

The props table of a component of Nuxt UI comes from its types, which `.storybook/nuxt-ui-props.ts` reads with the
compiler of TypeScript, since its compiled `.vue` keeps neither its types nor its comments. `.storybook/nuxt-ui-docs.ts`
sorts each prop into a category, Content, Appearance, Icons, State, Behavior or Advanced, then the events and the
slots, hides the HTML attributes a field or a link passes through, which ui.nuxt.com lists, gives each prop the
control its type calls for, and says what a prop that a DrinkIt page sets does where Nuxt UI leaves it unsaid.

Rules of a story:

- **Typed.** A story is `satisfies Meta<typeof Component>`, and `typecheck` reads the stories and `.storybook/`: a prop
  renamed without its stories fails it. The type-aware lint reads no `.vue` file: the `*.vue` shim that Nuxt writes for
  it, `typescript.shim`, types a component there, while `vue-tsc` keeps reading its props. A generic component of Nuxt
  UI, such as `UInput`, is typed by its props, `satisfies Meta<InputProps>`. A story casts nothing: `Table` and
  `CommandPalette` alone stand as `DefineComponent` of their props, since the slots Nuxt UI types for them fit no
  component type of Vue. A story binds a `v-model` on its args, such as `v-model="args.modelValue"`: the args of a Vue
  story are reactive.
- **Tested.** `pnpm --filter @drinkit/design-system test:ui` runs each story in Chromium through `addon-vitest`: its
  `play` function, and `addon-a11y`, which fails the story on any axe violation, in light and in dark: one Vitest
  project per color mode, each with its `initialGlobals`. A `play` that depends on the mode reads `globals.theme`. A
  story `OnAPhone` sets `globals.viewport` to `mobile`, which the run applies too.
- **Documented.** A component's description says when to use it and when not. It is the `/** */` docblock above
  `meta`, which the docs page and the components manifest both read: the manifest ignores
  `parameters.docs.description.component`. `showcase()` of
  `app/stories/nuxt-ui/showcase.ts` draws a story from a template that its page shows as code. A story of colors reads
  them from `#build/ui/<component>`, the theme Nuxt UI builds, so a color added to the theme shows without touching
  it, and its `play` checks that each `ui.<color>` token has its element.
- **Imports.** A story imports a component by its path, such as `@nuxt/ui/components/Icon.vue`: Nuxt ignores the
  `*.stories.ts` files, so it leaves their `#components` unresolved.
- **Names.** The lint refuses a `Dk` component named after one of Nuxt UI, such as `DkBadge.vue`: the layer themes
  Nuxt UI, it never wraps it.

## Tests

`pnpm --filter @drinkit/design-system test` runs the rules of `test/unit/`, each named after what it guards, and
`test:ui` runs each story in a browser, as [Stories](#stories) says. The UI tests of the app prove the layer in a real
page: the tokens, the fonts, the color mode and the contrast of each page.

## Limits

- `build-storybook` leaves out the faces of Geist that `@nuxt/fonts` writes to its cache, and copies them from there:
  Storybook in dev runs in the Nuxt dev server, which serves them.
- The controls of a docs page drive its first story only: the others render in a frame each, which the Story view
  drives.
- A page of documentation draws each story but the first in a frame of a fixed height, which a story sets when its
  content is taller: the framework gives each story its Nuxt app, but a plugin that calls `useNuxtApp()` outside a
  component, such as the locale head of `i18n-starter`, reads the last one created, and fails when two stories mount
  in the same page.
- Storybook lists the args of a story before the other rows of its props table, so the category of a story's first
  arg, such as Advanced for `portal`, can come before the others.
- The `dk.*` tokens that Nuxt UI does not read, such as `dk.primary-hover`, are not mapped onto its components yet:
  that comes with the first page built on them.
