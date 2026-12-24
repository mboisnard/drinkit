import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';
import { laubadeXoQuotes, pontetCanetQuotes, jmBlanc, laubadeXo, pontetCanet } from '../../stories/fixture.ts';
import DkValueTrend from './DkValueTrend.vue';

const meta = {
  title: 'DrinkIt/Time and value/DkValueTrend',
  tags: ['beta'],
  component: DkValueTrend,
  parameters: {
    docs: {
      story: { height: '200px' },
      description: {
        component: `The quote of a bottle over time: a sentence says what to remember, the line proves it, the price
paid drawn as a dashed line across it.
The arrow compares the last reading with the first, never with the price paid: an unchanged quote has its own arrow.

- **\`basis\`** names the kind of reading, asking or hammer price, with or without fees and taxes; the slot gives its
  source and date.
- **\`summary\`** is the text alternative of the line, which is decorative: it carries the word up, down or unchanged.
- **A loss** shows its arrow, its sign and the word of the summary, never its color alone.
- **Under three readings**, no line is drawn: the summary says what is known.
- **Not for** more than one series, nor a value without history, which is a \`DkPrice\`.`,
      },
    },
  },
  args: {
    series: pontetCanetQuotes,
    paid: pontetCanet.price.paid,
    summary: 'Up 81 % since 2019',
    basis: 'Average asking price, taxes included',
    deltaText: '+81 %',
    class: 'w-80',
  },
  render: (args) => ({
    components: { DkValueTrend },
    setup: () => ({ args }),
    template: '<DkValueTrend v-bind="args"><p class="text-xs text-muted">Example Price Index, 2 November 2026</p></DkValueTrend>',
  }),
} satisfies Meta<typeof DkValueTrend>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Up 81 % since 2019')).toBeVisible();
  },
};

/** A falling quote: the word, the arrow and the sign say it together */
export const Down: Story = {
  args: { series: laubadeXoQuotes, paid: laubadeXo.price.paid, summary: 'Down 6 % since 2023', deltaText: '−6 %' },
};

/** A quote that ends where it started: neither a gain nor a loss */
export const Unchanged: Story = {
  args: {
    series: [{ at: '2024', value: 95 }, { at: '2025', value: 98 }, { at: '2026', value: 95 }],
    paid: laubadeXo.price.paid,
    summary: 'Unchanged since 2024',
    deltaText: '0 %',
  },
};

/** In a list row: a short line and the change, the summary for a screen reader only */
export const Compact: Story = {
  args: { size: 'sm', class: undefined },
};

/** No source quotes this bottle: no line, and the summary says what the cellar counts instead */
export const NotAvailable: Story = {
  args: {
    series: [],
    paid: jmBlanc.price.paid,
    summary: 'No quote yet: the value of your cellar counts the price paid, 32 €',
    basis: undefined,
    deltaText: undefined,
  },
};
