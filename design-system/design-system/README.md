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
  only feed the shade utilities, such as `bg-primary-500`, which the lint refuses in a component.
- **Fonts.** `@nuxt/fonts` copies the WOFF2 files of the Fontsource packages of the layer into the build, asks no
  remote provider, and writes the fallback metrics that keep the page still while Geist loads. It looks for a package
  from the app's folder, where pnpm links none of a layer's packages, so the layer resolves them from its own.
- **Color mode.** Nuxt UI's color mode sets the `.dark` class of the tokens, from the system or from the user's choice
  kept in the `nuxt-color-mode` cookie, which the server reads to render the page in that choice. Its inline script
  runs before the page paints, so a dark page never flashes light, and `nuxt-security` gives it the nonce of the
  response, since its plugins run after every other. The pause of the transitions while the mode changes is off:
  Nuxt UI adds it as a style with no nonce, which the CSP refuses.

- **Drink icons.** `app/assets/icons/` holds the drink icons as the `i-drinkit-*` collection of Nuxt Icon, such as
  `i-drinkit-red-wine` or `i-drinkit-aroma-citrus`, drawn on the 24 px grid of Lucide with a 2 px stroke. Nuxt UI
  draws Lucide for the interface. The layer sets the `svg` mode, which writes each icon inline: the CSS mode would draw
  it as a mask and lose its liquid, the only fill. The outline takes the color of the text, and the liquid takes:
  - for a drink, the color of its family, which the page sets with `dk-fam-<family>`, such as `dk-fam-wine`, since a
    type does not tell its family;
  - for an aroma, a food or a reaction, its own `icon.*` token, at 30 %;
  - for an object, such as `i-drinkit-bottle`, the primary color.

  `dk-line` drops the liquid and draws the line of its surface instead, for print, a disabled state or a button.

- **No text.** The layer translates nothing, and its lint refuses an import of `@drinkit/i18n-starter` or of vue-i18n:
  a `Dk` component takes each text it shows, an `aria-label` included, as a prop or a slot, which the app fills from
  its catalog, as [ADR 029](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/2.decisions/029-build-the-design-system-as-a-tokens-package-and-a-nuxt-layer-over-nuxt-ui.md)
  decides. It takes a word of the domain as a key instead, from the configurations of `app/config/`:
  - `@drinkit/design-system/config/vocabulary`: the drink families, the phases of a drinking window and the states of
    a bottle with their color and icon, the bottle formats in litres, the 14 allergens, the reactions, the kinds of
    alert, the three AI mentions and the fields of a bottle;
  - `@drinkit/design-system/config/scales`: the steps of each scale, such as the dosage of a sparkling wine.
    `verified: false` marks thresholds that no source confirms yet, which a component shows only as an indication.

  The app names each word through its `useDesignSystemLabels()`, whose keys `drink.*`, `ai.*`, `reaction.*` and
  `alert.*` the type check holds to the catalog.

  `@drinkit/design-system/use-density` gives the Dk components below a page its density, `regular` on a phone or
  `compact` in a dense desktop list.

## Usage

An app lists `@drinkit/design-system` in its `dependencies` as `workspace:*` and in the `extends` of its
`nuxt.config.ts`, then imports the components of Nuxt UI from `#components`. It holds no color and no font of its
own: a component reads the semantic tokens, as the lint checks.

## Stories

Each component of the layer has its stories in a `<Component>.stories.ts` file of `app/`, which Storybook 10 renders
in the Nuxt app of the layer, through `@storybook-vue/nuxt`. `pnpm --filter @drinkit/design-system storybook` opens it
on port 6006, themed with the tokens, with a toolbar for the light or dark color mode and the mobile and desktop
viewports.

- **Typed.** A story is `satisfies Meta<typeof Component>`, and `typecheck` reads the stories and `.storybook/`: a prop
  renamed without its stories fails it.
- **Tested.** `pnpm --filter @drinkit/design-system test:ui` runs each story in Chromium through `addon-vitest`: its
  `play` function, and `addon-a11y`, which fails the story on any axe violation.
- **Imports.** A story imports a component by its path, such as `@nuxt/ui/components/Icon.vue`: Nuxt ignores the
  `*.stories.ts` files, so it leaves their `#components` unresolved.
- **Names.** The lint refuses a `Dk` component named after one of Nuxt UI, such as `DkBadge.vue`: the layer themes
  Nuxt UI, it never wraps it.

## Tests

`pnpm --filter @drinkit/design-system test` checks that each drink icon stays on the grid of Lucide, carries no `style`
attribute, which the CSP refuses, and reads no variable other than a token, and that each drink family of the tokens
has its glass and its tint, that the vocabulary follows the tokens and the icons, and that neither the catalog of the
app nor a story holds a word the Evin law forbids about alcohol, such as « meilleur » or "best". The lint names the
`Dk` components. Each story runs as a UI test, as
[Stories](#stories) says.

The UI tests of the app prove the layer: `theme.test.ts` that a page takes the tokens, `fonts.test.ts` that the fonts
come from the app's origin and do not move the page, `color-mode.test.ts` that the color mode script carries the nonce
and that each mode holds across a reload, and `expectAccessible` the contrast of each page.

## Limits

- Storybook draws the stories in the fallback fonts: `@nuxt/fonts` writes the faces of Geist in the build of Nuxt,
  which Storybook does not run.
- The `dk.*` tokens that Nuxt UI does not read, such as `dk.primary-hover` or `dk.primary-soft`, are not mapped onto
  its components yet: that comes with the first page built on them.
