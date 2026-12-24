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
    Resolver --> EmailTheme["dist/theme.mjml<br/>MJML attributes of the emails"]
    EmailTheme -- pnpm email --> Committed["email/theme.mjml<br/>committed, copied by the backend"]
    Resolver --> Agents["dist/tokens.json<br/>values, aliases and usage"]
    Theme -- imports --> Semantic
```

`pnpm --filter @drinkit/design-tokens build` writes the files of `dist/`, which git ignores, and `pnpm install` runs it
too, so that an app builds from a fresh clone. The [Nuxt layer](../design-system/README.md) imports
`@drinkit/design-tokens/theme.css` after Tailwind, the emails read `email.json`, and a coding agent reads `tokens.json`
rather than writing a token name from memory.

The emails take the tokens through `email/theme.mjml`: the `<mj-attributes>` of the light theme, such as the color of
a text or a button and the `card`, `field`, `muted` and `code` classes, which every MJML template of the backend
includes, so that no template writes a color. The backend builds with Gradle alone, so this one file is committed,
and `pnpm --filter @drinkit/design-tokens email` writes it again after a change to the tokens: the test of the package
fails while it differs from the build.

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
| Data | `families.tokens.json`, its dark values in `families.dark.tokens.json`: one color per drink family. `icons.tokens.json`, its dark values in `icons.dark.tokens.json`: one tint per aroma, food and reaction icon. `topics.tokens.json`, its dark values in `topics.dark.tokens.json`: a soft and an ink for each of six topic hues. The only colors outside the primitives that alias none, since each is a value of its own | a tile, a drink icon, a map marker, a chart; the liquid of a taste icon; the tile, icon and eyebrow of a section or topic |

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
- **Renames.** Renaming or removing a `ui.*`, `dk.*`, `drink.*`, `icon.*` or `topic.*` token breaks the apps, the emails and the agents
  that read it. So a token in use is never renamed in one step: it takes `$deprecated` with the token that replaces it
  as an alias, such as `"$deprecated": "Use {ui.text-muted}"`, which the test checks, and leaves once no code reads it.

## The contrast test

Each color outside the primitives declares its kind in `contrast`, `text` for 4.5:1, `non-text` for 3:1 (WCAG 2.2
AA) or `none` for a background or a hairline, and lists in `pairWith` the backgrounds it is shown on.
`pnpm --filter @drinkit/design-tokens test` builds the tokens and fails on each pair under its ratio, in light and in
dark. Terrazzo's own `a11y/min-contrast` rule reads only the default value of a token, so it cannot check the dark
theme ([terrazzo#785](https://github.com/terrazzoapp/terrazzo/issues/785)).

A topic color names a section or a topic, on its tile (`topic.<hue>.soft`) and on its icon and eyebrow
(`topic.<hue>.ink`): `rosewood`, `plum`, `cognac`, `olive`, `night` and `verdigris`. It never colors a button, a link,
a body text, a state or a drink family, and goes with its icon and its label.

A family color is never the only cue of its family, since several look alike to a color blind reader: its name or its
icon goes beside it, as WCAG 1.4.1 asks.
