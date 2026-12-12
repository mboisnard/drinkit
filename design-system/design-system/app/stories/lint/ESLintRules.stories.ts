import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';
import { drinkitRules } from '@drinkit/eslint-config/rules';

type RuleName = keyof typeof drinkitRules;

const meta = {
  title: 'Lint/ESLint/Rules',
  parameters: {
    docs: {
      description: {
        component: `The rules of the \`drinkit\` plugin of \`@drinkit/eslint-config\`, each read from its own meta: what it
refuses and what it says when it does. Every finding is an error. The rules of the presets have their page on the site
of their plugin, and the Overview gives each setting DrinkIt changes.`,
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function rulePage(name: RuleName): Story {
  const rule = drinkitRules[name].meta;

  return {
    render: () => ({
      setup: () => ({
        name: `drinkit/${name}`,
        description: rule?.docs?.description,
        kind: rule?.type,
        messages: Object.values(rule?.messages ?? {}),
      }),
      template: `<article class="flex flex-col gap-3 text-sm">
        <h3 class="font-mono text-base font-semibold">{{ name }}</h3>
        <p>{{ description }}</p>
        <p class="text-muted">Kind: {{ kind }}. Level: error.</p>
        <h4 class="font-semibold">What it reports</h4>
        <ul class="list-disc ps-5">
          <li v-for="message in messages" :key="message">{{ message }}</li>
        </ul>
      </article>`,
    }),
    // A rule always has a description and at least one message
    play: async ({ canvasElement }) => {
      const page = within(canvasElement);

      await expect(page.getAllByRole('listitem').length).toBeGreaterThan(0);
      await expect(page.getByRole('heading', { level: 3 }).nextElementSibling).not.toBeEmptyDOMElement();
    },
  };
}

export const NoModuleState = rulePage('no-module-state');
export const NoUnguardedBrowserGlobal = rulePage('no-unguarded-browser-global');
export const NoAsyncComposable = rulePage('no-async-composable');
export const ComposableUsesReactivity = rulePage('composable-uses-reactivity');
export const TemplateDisableHasReason = rulePage('template-disable-has-reason');
export const SemanticTokensOnly = rulePage('semantic-tokens-only');
