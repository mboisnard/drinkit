import { watchEffect } from 'vue';
import { useColorMode } from '#imports';
import type { Preview } from '@storybook-vue/nuxt';

export default {
  parameters: {
    // An axe violation fails the story, in Storybook as in its Vitest run
    a11y: { test: 'error' },
    viewport: {
      options: {
        mobile: { name: 'Mobile', styles: { width: '390px', height: '844px' }, type: 'mobile' },
        desktop: { name: 'Desktop', styles: { width: '1280px', height: '800px' }, type: 'desktop' },
      },
    },
  },
  globalTypes: {
    theme: {
      description: 'Color mode',
      toolbar: { icon: 'mirror', items: ['light', 'dark'], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: 'light' },
  decorators: [
    // Through the color mode of Nuxt UI, which sets the .dark class the tokens read, as in the app
    (story, context) => ({
      components: { story },
      setup() {
        const colorMode = useColorMode();
        watchEffect(() => {
          colorMode.preference = context.globals.theme as string;
        });
      },
      template: '<story />',
    }),
  ],
} satisfies Preview;
