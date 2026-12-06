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

`pnpm --filter @drinkit/design-tokens build` writes the files of `dist/`, which git ignores, and `pnpm install` runs it
too, so that an app builds from a fresh clone. The [Nuxt layer](../design-system/README.md) imports
`@drinkit/design-tokens/theme.css` after Tailwind, the emails read `email.json`, and a coding agent reads `tokens.json`
rather than writing a token name from memory.

`theme.css` holds in `@theme static` only what Tailwind turns into utilities and what both themes share: the color
ramps, the radii, the curves and the shadows. It imports `semantic.css`, which holds every other token as a plain
variable, as Tailwind advises. Light goes in `:root`, and the values dark changes go in `.dark`, the class of Nuxt UI's
color mode, each block with its `color-scheme`. A shadow utility reads its `dk.shadow` variable, since Tailwind writes
the value of a theme shadow into its utility and would keep the light one in dark.

`semantic.css` declares its variables outside any cascade layer: Nuxt UI declares its own in `@layer theme`, so a token
wins over the default of Nuxt UI whatever the order of the imports.

## The three tiers

| Tier | Files | Used by |
|---|---|---|
| Primitives | `primitives.tokens.json`: the `cognac`, `oak`, `night`, `wine` and status ramps, the radii | the semantic tokens only |
| Semantic | `semantic.tokens.json`, its dark values in `semantic.dark.tokens.json`: `ui.*`, `dk.*`, motion, curves, shadows | the components |
| Data | `families.tokens.json`, its dark values in `families.dark.tokens.json`: one color per drink family. `icons.tokens.json`, its dark values in `icons.dark.tokens.json`: one tint per aroma, food and reaction icon. The only colors outside the primitives that alias none, since each is a value of its own | a tile, a drink icon, a map marker, a chart; the liquid of a taste icon |

## Conventions

- **Names.** Every name is in English and in kebab case, which Terrazzo's `core/consistent-naming` rule checks.
- **`ui.*` belongs to Nuxt UI.** It holds only the variables of Nuxt UI 4 under their own names, so that a token
  overrides the default of Nuxt UI rather than standing beside it. What DrinkIt adds lives under `dk.*`.
- **Ramps.** Each ramp has the eleven shades from 50 to 950 that a color of the Nuxt UI theme needs. A shade the design
  left out is derived in OKLCH from its neighbours, and the `$description` of its ramp says which ones. A surface,
  hairline or text the design tuned between two of them is a shade of its own, named after its place on the ramp, such
  as `oak.25` for the page background: a semantic color always aliases a primitive, and the test keeps each ramp from
  its lightest shade to its darkest. The ramp of `oak` is therefore irregular on purpose: `oak.960` and `oak.975`,
  darker than `oak.950`, are the backgrounds of the dark theme.
- **Radii.** The radius tokens replace the scale Nuxt UI derives from `--ui-radius`, which takes the `sm` radius.
- **Usage.** A token is declared once, with its light value, its `$description` and, under
  `$extensions["com.drinkit"]`, its `useFor` and `doNotUseFor`, on the token or on its group. A token whose dark value
  differs gets a line in the dark file of its tier, its value only.
- **Colors.** A color is written in `srgb`, which Terrazzo's `core/colorspace` rule checks, with its `hex` beside its
  components: the build fails when the two disagree, since the emails read the hex. DTCG makes the hex an optional
  fallback, so the agreement of the two is a rule of DrinkIt, not of the format.
- **What Nuxt UI does not read.** `dk.primary-hover`, `dk.primary-active`, `dk.on-primary`, `dk.ring` and
  `dk.focus-ring` take effect only once the Nuxt layer maps them onto the components, as their `$description` says.
  The layer already maps the soft pairs, `dk.primary-soft` with `dk.on-primary-soft` and `dk.secondary-soft` with
  `dk.on-secondary-soft`, onto the tonal variants of Nuxt UI, since its 10 % tint leaves `ui.primary` and
  `ui.secondary` under 4.5:1 in light.
- **Left to Tailwind.** The spacing and the breakpoints keep the defaults of Tailwind, which the tokens do not repeat.
- **Motion.** The tokens give the durations and the curves. Under `prefers-reduced-motion`, a transition keeps its
  opacity and drops its transform: no token can drop a transform, so the Nuxt layer of the design system applies that
  rule ([#685](https://github.com/mboisnard/drinkit/issues/685)).
- **Renames.** Renaming or removing a `ui.*`, `dk.*`, `drink.*` or `icon.*` token breaks the apps, the emails and the agents
  that read it. So a token in use is never renamed in one step: it takes `$deprecated` with the token that replaces it
  as an alias, such as `"$deprecated": "Use {ui.text-muted}"`, which the test checks, and leaves once no code reads it.

## The contrast test

Each color outside the primitives declares its kind in `contrast`: `text` asks for 4.5:1, `non-text` for 3:1, the WCAG
2.2 AA ratios, and `none` marks a background or a hairline that only decorates. A `text` or `non-text` color lists in
`pairWith` the backgrounds it is shown on. `pnpm --filter @drinkit/design-tokens test` builds the tokens, checks each
pair in light and in dark, and fails on each pair under its ratio, and on a color without its kind or its backgrounds.
The same test keeps `oak-500` away from any text, gives each drink family a dark color of its own, and keeps rosé
apart from wine under each color blindness.

`ui.text-dimmed` is a text: Nuxt UI writes the placeholder of a field in it. `ui.border-accented` is the outline Nuxt
UI draws around a field, so it reaches 3:1.

The soft variant of a Nuxt UI component writes its color on a tenth of that color. `ui.primary` and `ui.secondary` fall
under 4.5:1 there in light, which the test states: the Nuxt layer of
[#685](https://github.com/mboisnard/drinkit/issues/685) gives the soft variant `dk.on-primary-soft` on `dk.primary-soft`
instead.

Several drink families look alike to a color blind reader, so a family color is never the only cue of its family: its
name or its icon goes beside it, as WCAG 1.4.1 asks. The test holds each family's `doNotUseFor` to that while two
families look alike.

Terrazzo's own `a11y/min-contrast` rule reads only the default value of a token, so it cannot check the dark theme
([terrazzo#785](https://github.com/terrazzoapp/terrazzo/issues/785)). Naming any lint rule in `terrazzo.config.ts`
drops the rules Terrazzo applies by default, so the config names the `core/valid-*` rules that check each value
against its type.
