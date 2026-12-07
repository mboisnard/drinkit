import type { DefineComponent } from 'vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';
import { laubadeXoQuotes, pontetCanetQuotes, jmBlanc, laubadeXo, pontetCanet } from '../../stories/fixture.ts';
import DkValueTrend from './DkValueTrend.vue';
import type { DkValueTrendProps } from './types.ts';

// The type-aware lint reads no .vue file: its props type stands for the component
const valueTrend = DkValueTrend as unknown as DefineComponent<DkValueTrendProps>;

const meta = {
  title: 'DrinkIt/Time and value/DkValueTrend',
  component: valueTrend,
  parameters: {
    docs: {
      story: { height: '200px' },
      description: {
        component: `The quote of a bottle over time: a sentence says what to remember, the line proves it, the price
paid drawn as a dashed line under it.

- **\`summary\`** is the text alternative of the line, which is decorative: it carries the word up or down.
- **A loss** shows its arrow, its sign and the word of the summary, never its color alone.
- **Under three readings**, no line is drawn: the summary says what is known.
- **Not for** more than one series, nor a value without history, which is a \`DkPrice\`.`,
      },
    },
  },
  args: {
    series: pontetCanetQuotes,
    paid: pontetCanet.price.paid,
    summary: 'Up 81 % since purchase',
    deltaText: '+81 %',
    class: 'w-80',
  },
  render: (args) => ({
    components: { DkValueTrend: valueTrend },
    setup: () => ({ args }),
    template: '<DkValueTrend v-bind="args"><p class="text-xs text-muted">Wine-Searcher, 2 November 2026</p></DkValueTrend>',
  }),
} satisfies Meta<typeof valueTrend>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Up 81 % since purchase')).toBeVisible();
  },
};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** A quote under the price paid: the word, the arrow and the sign say it together */
export const Down: Story = {
  args: { series: laubadeXoQuotes, paid: laubadeXo.price.paid, summary: 'Down 6 % since purchase', deltaText: '−6 %' },
};

export const DownInDark: Story = { ...Down, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** In a list row: a short line and the change, the summary for a screen reader only */
export const Compact: Story = {
  args: { size: 'sm', class: undefined },
};

export const CompactInDark: Story = { ...Compact, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** No source quotes this bottle: no line, and the summary says what the cellar counts instead */
export const NotAvailable: Story = {
  args: {
    series: [],
    paid: jmBlanc.price.paid,
    summary: 'No quote yet: the value of your cellar counts the price paid, 32 €',
    deltaText: undefined,
  },
};

export const NotAvailableInDark: Story = { ...NotAvailable, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
