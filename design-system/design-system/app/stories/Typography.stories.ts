import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';

const meta = {
  title: 'Foundations/Typography',
  parameters: {
    docs: {
      description: {
        component: `Geist for the text, Geist Mono for the codes and the vintages, served by the app from their npm
packages. The sizes, the weights, the spacing and the breakpoints are those of Tailwind, which the tokens do not repeat:
a page keeps to the few below. A number that lines up in a column takes \`tabular-nums\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Roles: Story = {
  render: () => ({
    template: `<dl class="grid grid-cols-[10rem_1fr] items-baseline gap-x-6 gap-y-4">
      <dt class="text-xs text-muted">Title, text-2xl semibold</dt><dd class="text-2xl font-semibold">My cellars</dd>
      <dt class="text-xs text-muted">Heading, text-lg semibold</dt><dd class="text-lg font-semibold">Château Margaux</dd>
      <dt class="text-xs text-muted">Text, text-sm</dt><dd class="text-sm">A full-bodied red, to open from 2028.</dd>
      <dt class="text-xs text-muted">Label, text-sm medium</dt><dd class="text-sm font-medium">Cellar name</dd>
      <dt class="text-xs text-muted">Detail, text-xs muted</dt><dd class="text-xs text-muted">Added on 12 March</dd>
      <dt class="text-xs text-muted">Vintage, mono</dt><dd class="font-mono tabular-nums">2015 · 2019 · 2020</dd>
    </dl>`,
  }),
  play: async ({ canvasElement }) => {
    // @nuxt/fonts adds the fallbacks with their metrics after the family
    await expect(getComputedStyle(within(canvasElement).getByText('2015 · 2019 · 2020')).fontFamily).toMatch(/^"Geist Mono"/);
  },
};
