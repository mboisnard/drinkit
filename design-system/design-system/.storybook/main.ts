import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook-vue/nuxt';

export default {
  stories: ['../app/**/*.stories.ts'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-vitest'],
  framework: '@storybook-vue/nuxt',
  // First, so that the helper exists when the plugins of the Nuxt app load
  previewAnnotations: (entries: string[] = []) => [fileURLToPath(new URL('color-mode-helper.ts', import.meta.url)), ...entries],
} satisfies StorybookConfig;
