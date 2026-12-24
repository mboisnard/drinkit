import UButton from '@nuxt/ui/components/Button.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';

import { pontetCanet, tempierRose } from '../../stories/fixture.ts';
import DkPrice from './DkPrice.vue';

const meta = {
  title: 'DrinkIt/Time and value/DkPrice',
  tags: ['beta'],
  component: DkPrice,
  parameters: {
    docs: {
      story: { height: '150px' },
      description: {
        component: `What one bottle cost and what it is worth today, with the change of the quote: its sign, its arrow and
its words go together, the color of a gain or a loss never alone.

- **\`quote\`** and **\`previousQuote\`** set the way of the change, up, down or flat: two readings of one kind. The price
  paid is shown beside them, never compared: a cellar-door price against an asking price is a gain no sale backs.
- **\`quoteBasis\`** names that kind, asking or hammer price, with or without fees and taxes.
- **The default slot** says the change in words, with the source and the date of the quote, or offers to estimate a
  quote that is missing: a quote never shows without its source and its date.
- **Not for** a value over time, which is \`DkValueTrend\`, nor an advice to buy or sell.`,
      },
    },
  },
  args: {
    quote: pontetCanet.price.quote,
    previousQuote: pontetCanet.price.previousQuote,
    quoteBasis: 'Average asking price, taxes included',
    paidLabel: 'Paid',
    paidText: '118 €',
    quoteLabel: 'Quote',
    quoteText: '214 €',
    gapText: '+6 %',
    class: 'w-72',
  },
  render: (args) => ({
    components: { DkPrice },
    setup: () => ({ args }),
    template: `<DkPrice v-bind="args">
      <p class="text-xs text-muted">+13 € a bottle, up in a year. Quote of 2 November, Example Price Index.</p>
    </DkPrice>`,
  }),
} satisfies Meta<typeof DkPrice>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A quote above the one of a year before */
export const Gain: Story = {
  play: async ({ canvasElement }) => {
    // The gap reads without its color: a sign and a word
    await expect(within(canvasElement).getByText('+6 %')).toBeVisible();
    await expect(within(canvasElement).getByText(/up in a year\./)).toBeVisible();
  },
};

/** A quote under the one of a year before: the minus sign and the arrow down say it without the color */
export const Loss: Story = {
  args: {
    quote: tempierRose.price.quote,
    previousQuote: tempierRose.price.previousQuote,
    paidText: '32 €',
    quoteText: '29 €',
    gapText: '−9 %',
  },
  render: (args) => ({
    components: { DkPrice },
    setup: () => ({ args }),
    template: `<DkPrice v-bind="args">
      <p class="text-xs text-muted">−3 € a bottle, down in a year. Quote of 2 November, Example Price Index.</p>
    </DkPrice>`,
  }),
};

/** No market quotes this bottle: N/A is an information, with the action that estimates it */
export const NotQuoted: Story = {
  args: {
    quote: undefined,
    previousQuote: undefined,
    quoteBasis: undefined,
    paidText: '39 €',
    quoteText: 'N/A',
    gapText: undefined,
  },
  render: (args) => ({
    components: { DkPrice, UButton },
    setup: () => ({ args }),
    template: `<DkPrice v-bind="args">
      <p class="text-xs text-muted">No quote for this bottle: it is too rare or too recent.</p>
      <UButton label="Enter an estimate" variant="link" class="justify-self-start p-0" />
    </DkPrice>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByText('N/A')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Enter an estimate' })).toBeVisible();
  },
};
