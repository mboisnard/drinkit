---
name: design-system
description: Builds a screen or a component of DrinkIt from its design system, reading the components, their props and their stories from Storybook and the tokens from their source, never from memory. Use it before designing a screen, drawing a mockup, choosing a component or a color, or adding or changing a component of the design system or its stories.
paths:
  - "design-system/design-system/app/**"
  - "design-system/design-tokens/tokens/**"
  - "**/*-frontend/app/**/*.vue"
---

# Building with the design system

The design system is two packages under `design-system/`: the tokens of `@drinkit/design-tokens`, and the Nuxt layer
of `@drinkit/design-system`, which themes Nuxt UI and adds the `Dk*` components of the domain. Their READMEs and
[ADR 029](../../../docs/content/en/2.decisions/029-build-the-design-system-as-a-tokens-package-and-a-nuxt-layer-over-nuxt-ui.md)
say why it is built so. A name of component, prop or token comes from one of the sources below, never from memory.

## Read the components from Storybook

- **The `storybook` MCP server** of `.mcp.json`, when `pnpm --filter @drinkit/design-system storybook` runs:
  `docs-list` lists every component, `docs-show` gives its description, its props, its slots and the code of each
  story, `stories-preview` links a story, `test-run` runs the stories of a component. It fails to connect otherwise.
- **Without the dev server**, the components manifest the docs site publishes,
  <https://mboisnard.github.io/drinkit/storybook/manifests/components.json>, read with a fetch: each component in it
  refers to the files of its props and of its stories, under `storybook/services/core/`. It shows `master`.
- **For a branch**, the same manifest that `build-storybook` writes in
  `design-system/design-system/storybook-static/manifests/`.
- **The `nuxt-ui` MCP server** for a component of Nuxt UI: its props, its slots and its examples. Its theme in
  DrinkIt is the layer's, shown in the Nuxt UI section of Storybook.

## Choose what a screen uses

- A component of Nuxt UI first, as the layer themes it. A `Dk*` component for a word of the domain, such as a
  bottle, a rating or a drinking window. The description of each component says when to use it and when not.
- A color, a radius, a shadow or a motion is a semantic token: `ui.*` or `dk.*` in
  `design-system/design-tokens/tokens/semantic.tokens.json`, whose `useFor` and `doNotUseFor` say where it goes.
  The lint refuses a raw value or a primitive token.
- A text is a key of the app's catalog: a `Dk*` component holds none.

## Change the design system

Its README holds the rules of a component and of a story. `pnpm --filter @drinkit/design-system lint`, `typecheck`
and `test:ui` prove them: each story runs in light and in dark, with its `play` function and an axe audit.
