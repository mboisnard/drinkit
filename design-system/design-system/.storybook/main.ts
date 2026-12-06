import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook-vue/nuxt';
import { readNuxtUiMeta } from './nuxt-ui-props.ts';

const NUXT_UI_META = 'virtual:nuxt-ui-meta';

export default {
  stories: ['../app/**/*.mdx', '../app/**/*.stories.ts'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  framework: {
    name: '@storybook-vue/nuxt',
    options: { docgen: 'vue-component-meta' },
  },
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
    ],
  }),
  // First, so that the helper exists when the plugins of the Nuxt app load
  previewAnnotations: (entries: string[] = []) => [fileURLToPath(new URL('color-mode-helper.ts', import.meta.url)), ...entries],
} satisfies StorybookConfig;
