import { cpSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook-vue/nuxt';
import { readNuxtUiMeta } from './nuxt-ui-props.ts';

const NUXT_UI_META = 'virtual:nuxt-ui-meta';
const NUXT_FONTS = fileURLToPath(new URL('../node_modules/.cache/nuxt/.nuxt/cache/fonts', import.meta.url));

export default {
  stories: ['../app/**/*.mdx', '../app/**/*.stories.ts'],
  storySorts: [{
    order: [
      'Introduction', 'Guidelines',
      'Foundations', ['Colors', 'Typography', 'Radius and elevation', 'Motion', 'Icons', 'Logo', 'Accessibility'],
      'DrinkIt',
      ['Identity', 'Characteristics and taste', 'Time and value', 'Cellar', 'Scan and AI', 'Search and media', 'Cooking and alerts'],
      'Nuxt UI', ['Actions', 'Forms', 'Navigation', 'Feedback', 'Display', 'Overlays'],
      'Lint', ['ESLint', ['Overview', 'Rules'], 'Stylelint', ['Overview', 'Rules']],
    ],
  }],
  // The logo of the sidebar and the tab, from the variants the design system holds
  staticDirs: [{ from: '../app/assets/brand', to: '/brand' }],
  managerHead: (head = '') => `${head}<link rel="icon" type="image/svg+xml" href="brand/symbol.svg">`,
  // addon-mcp serves the components, their props and their stories to an agent, at /mcp of the dev server
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest', '@storybook/addon-mcp'],
  framework: '@storybook-vue/nuxt',
  // The props tables of Nuxt UI, read from its types once, which the preview imports
  viteFinal: (config) => ({
    ...config,
    plugins: [
      ...(config.plugins ?? []),
      {
        name: 'drinkit:nuxt-ui-meta',
        resolveId: (id: string) => (id === NUXT_UI_META ? `\0${NUXT_UI_META}` : undefined),
        load: (id: string) => (id === `\0${NUXT_UI_META}` ? `export default ${JSON.stringify(readNuxtUiMeta())}` : undefined),
      },
      // A static build leaves out the fonts @nuxt/fonts writes to its cache, which the CSS loads from _nuxt/fonts
      {
        name: 'drinkit:nuxt-fonts',
        apply: 'build',
        closeBundle() { cpSync(NUXT_FONTS, join(config.build?.outDir ?? '', '_nuxt/fonts'), { recursive: true }); },
      },
    ],
  }),
  // First, so that the helper exists when the plugins of the Nuxt app load
  previewAnnotations: (entries: string[] = []) => [fileURLToPath(new URL('color-mode-helper.ts', import.meta.url)), ...entries],
} satisfies StorybookConfig;
