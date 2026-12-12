import { ref, watchEffect } from 'vue';
import { useColorMode } from '#imports';
import UApp from '@nuxt/ui/components/App.vue';
import type { Preview } from '@storybook-vue/nuxt';
import { UPDATE_GLOBALS } from 'storybook/internal/core-events';
import { addons } from 'storybook/preview-api';
import nuxtUiMeta from 'virtual:nuxt-ui-meta';
import DocsPage from './DocsPage.mdx';
import './docs-page.css';
import { nuxtUiArgTypes } from './nuxt-ui-docs.ts';

type ArgTypesEnhancer = NonNullable<Preview['argTypesEnhancers']>[number];

function themeIn(search: string): string | undefined {
  return /theme:(\w+)/.exec(new URLSearchParams(search).get('globals') ?? '')?.[1];
}

// An attribute set to undefined holds the text "undefined": only a theme the URL or a change names is kept
function keepDocsTheme(theme: string | undefined): void {
  if (theme) {
    document.documentElement.dataset.docsTheme = theme;
  }
}

/**
 * A page of documentation draws each story in a frame of its own, which the toolbar never reaches and which the page
 * draws again at each change: the page keeps its theme on its root, and a story in one of its frames follows it.
 */
function docsPageTheme() {
  const theme = ref<string>();

  if (new URLSearchParams(location.search).get('viewMode') === 'docs') {
    keepDocsTheme(themeIn(location.search));
    addons.getChannel().on(UPDATE_GLOBALS, ({ globals }: { globals: { theme?: string } }) => {
      keepDocsTheme(globals.theme);
    });

    return theme;
  }

  try {
    const page = window.parent.document.documentElement;
    theme.value = page.dataset.docsTheme;
    new MutationObserver(() => {
      theme.value = page.dataset.docsTheme;
    }).observe(page, { attributeFilter: ['data-docs-theme'] });
  } catch {
    // A parent of another origin, such as the runner of the tests: no page of documentation around
  }

  return theme;
}

const docsTheme = docsPageTheme();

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
    // Each story of a page of documentation in its own frame, but the first, which the page draws for its controls: the
    // framework gives each story its Nuxt app, but a plugin reads the last one created, such as the locale head of
    // i18n-starter, which fails when two stories mount in the same page
    docs: { page: DocsPage, story: { inline: false, height: '100px' } },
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
          colorMode.preference = docsTheme.value ?? context.globals.theme as string;
        });
      },
      template: '<UApp :toaster="null"><story /></UApp>',
    }),
  ],
} satisfies Preview;
