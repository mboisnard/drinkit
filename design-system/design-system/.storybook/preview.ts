import { watchEffect } from 'vue';
import { useColorMode } from '#imports';
import UApp from '@nuxt/ui/components/App.vue';
import type { Preview } from '@storybook-vue/nuxt';
import nuxtUiMeta from 'virtual:nuxt-ui-meta';
import { nuxtUiArgTypes } from './nuxt-ui-docs.ts';

type ArgTypesEnhancer = NonNullable<Preview['argTypesEnhancers']>[number];

/**
 * The compiled components of Nuxt UI keep neither their types nor their comments: their rows come from their types.
 * Storybook lists the args of a story first, then the other rows by category.
 */
function nuxtUiRows({ component, argTypes }: Parameters<ArgTypesEnhancer>[0]): ReturnType<ArgTypesEnhancer> {
  // eslint-disable-next-line @typescript-eslint/naming-convention -- the name Vue gives a compiled component
  const name = (component as { __name?: string } | undefined)?.__name?.replace(/^U(?=[A-Z])/, '');
  const meta = name ? nuxtUiMeta[name] : undefined;

  return name && meta ? nuxtUiArgTypes(name, meta) : argTypes;
}

export default {
  // Each component gets a page of documentation: its description, its props and each story with its code
  tags: ['autodocs'],
  parameters: {
    options: {
      storySort: {
        order: [
          'Introduction', 'Guidelines', 'Foundations', 'DrinkIt',
          ['Identity', 'Characteristics and taste', 'Time and value', 'Cellar', 'Scan and AI', 'Search and media', 'Cooking and alerts'],
          'Nuxt UI', ['Actions', 'Forms', 'Navigation', 'Feedback', 'Display', 'Overlays'],
        ],
      },
    },
    // Each story of a page of documentation in its own frame: the framework gives each story its Nuxt app, but a plugin
    // reads the last one created, such as the locale head of i18n-starter, which fails when the stories mount together
    docs: { story: { inline: false, height: '100px' } },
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
  argTypesEnhancers: [nuxtUiRows],
  decorators: [
    // Through the color mode of Nuxt UI, which sets the .dark class the tokens read, and inside UApp, whose provider a
    // tooltip needs, as in the app. Without its toaster: the stories of Toast hold their own
    (story, context) => ({
      components: { story, UApp },
      setup() {
        const colorMode = useColorMode();
        watchEffect(() => {
          colorMode.preference = context.globals.theme as string;
        });
      },
      template: '<UApp :toaster="null"><story /></UApp>',
    }),
  ],
} satisfies Preview;
