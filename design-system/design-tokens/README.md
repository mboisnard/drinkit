# Design tokens

The tokens of DrinkIt, the one source of the colors, radii, elevations and motion that the apps, the documentation
site and the emails share, published in the pnpm workspace as `@drinkit/design-tokens`. They are written in the
[DTCG 2025.10](https://tr.designtokens.org/format/) format and built by [Terrazzo](https://terrazzo.app/), and know no
framework.
[ADR 029](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/2.decisions/029-build-the-design-system-as-a-tokens-package-and-a-nuxt-layer-over-nuxt-ui.md)
records why the design system is built this way, and the outcome of the Terrazzo spike.

## How it works

```mermaid
flowchart LR
    Sources["tokens/*.tokens.json"] --> Resolver["drinkit.resolver.json<br/>theme: light or dark"]
    Resolver --> Theme["dist/theme.css<br/>Tailwind @theme static"]
    Resolver --> Semantic["dist/semantic.css<br/>:root and .dark"]
    Resolver --> Email["dist/email.json<br/>hex of the light theme"]
    Resolver --> Agents["dist/tokens.json<br/>values, aliases and usage"]
    Theme -- imports --> Semantic
```

`pnpm --filter @drinkit/design-tokens build` writes the files of `dist/`, which git ignores. An app imports
`@drinkit/design-tokens/theme.css` after Tailwind, the emails read `email.json`, and a coding agent reads `tokens.json`
rather than writing a token name from memory.

`theme.css` holds in `@theme static` only what Tailwind turns into utilities and what both themes share: the color
ramps, the radii, the curves and the shadows. It imports `semantic.css`, which holds every other token as a plain
variable, as Tailwind advises. Light goes in `:root`, and the values dark changes go in `.dark`, the class of Nuxt UI's
color mode, each block with its `color-scheme`. A shadow utility reads its `dk.shadow` variable, since Tailwind writes
the value of a theme shadow into its utility and would keep the light one in dark.

## The three tiers

| Tier | Files | Used by |
|---|---|---|
| Primitives | `primitives.tokens.json`: the `cognac`, `oak`, `night`, `wine` and status ramps, the radii | the semantic tokens only |
| Semantic | `semantic.tokens.json`, its dark values in `semantic.dark.tokens.json`: `ui.*`, `dk.*`, motion, curves, shadows | the components |
| Data | `families.tokens.json`, its dark values in `families.dark.tokens.json`: one color per drink family | a tile, a drink icon, a map marker, a chart |

## Conventions

- **Names.** Every name is in English and in kebab case, which Terrazzo's `core/consistent-naming` rule checks.
- **`ui.*` belongs to Nuxt UI.** It holds only the variables of Nuxt UI 4 under their own names, so that a token
  overrides the default of Nuxt UI rather than standing beside it. What DrinkIt adds lives under `dk.*`.
- **Ramps.** Each ramp has the eleven shades from 50 to 950 that a color of the Nuxt UI theme needs. A shade the design
  left out is derived in OKLCH from its neighbours, and the `$description` of its ramp says which ones.
- **Radii.** The radius tokens replace the scale Nuxt UI derives from `--ui-radius`, which takes the `sm` radius.
- **Usage.** A token is declared once, with its light value, its `$description` and, under
  `$extensions["com.drinkit"]`, its `useFor` and `doNotUseFor`, on the token or on its group. A token whose dark value
  differs gets a line in the dark file of its tier, its value only.
- **Colors.** A color is written in `srgb`, which Terrazzo's `core/colorspace` rule checks, with its `hex` beside its
  components: the build fails when the two disagree, since the emails read the hex.
- **Renames.** A token in use is never renamed in one step: it takes `$deprecated` with the name that replaces it, and
  leaves once no code reads it.

## The contrast test

A color shown on a background lists those backgrounds in `pairWith` and its kind in `contrast`: `text` asks for 4.5:1,
`non-text` for 3:1, the WCAG 2.2 AA ratios. `pnpm --filter @drinkit/design-tokens test` builds the tokens, checks each
pair in light and in dark, and fails on each pair under its ratio. The same test keeps `oak-500` away from any
text, gives each drink family a dark color of its own, and keeps rosé apart from wine under each color blindness.

Terrazzo's own `a11y/min-contrast` rule reads only the default value of a token, so it cannot check the dark theme.
