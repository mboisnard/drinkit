import type { DefineComponent } from 'vue';
import UButton from '@nuxt/ui/components/Button.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';

import { monkey47, pontetCanet, tempierRose } from '../../stories/fixture.ts';
import DkPrice from './DkPrice.vue';
import type { DkPriceProps } from './types.ts';

// The type-aware lint reads no .vue file: its props type stands for the component
const price = DkPrice as unknown as DefineComponent<DkPriceProps>;

const meta = {
  title: 'DrinkIt/Time and value/DkPrice',
  component: price,
  parameters: {
    docs: {
      story: { height: '150px' },
      description: {
        component: `What one bottle cost and what it is worth today, with the gap between the two: its sign, its arrow and
its words go together, the color of a gain or a loss never alone.

- **\`paid\`** and **\`quote\`** set the way of the gap, up, down or flat; the texts say the amounts as the app formats them.
- **The default slot** says the gap in words, with the source and the date of the quote, or offers to estimate a
  quote that is missing: a quote never shows without its source and its date.
- **Not for** a value over time, which is \`DkValueTrend\`, nor an advice to buy or sell.`,
      },
    },
  },
  args: {
    paid: pontetCanet.price.paid,
    quote: pontetCanet.price.quote,
    paidLabel: 'Paid',
    paidText: '118 €',
    quoteLabel: 'Quote',
    quoteText: '214 €',
    gapText: '+81 %',
    class: 'w-72',
  },
  render: (args) => ({
    components: { DkPrice: price },
    setup: () => ({ args }),
    template: `<DkPrice v-bind="args">
      <p class="text-xs text-muted">+96 € a bottle, up. Market quote of 2 November, Wine-Searcher.</p>
    </DkPrice>`,
  }),
} satisfies Meta<typeof price>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A quote above the price paid */
export const Gain: Story = {
  play: async ({ canvasElement }) => {
    // The gap reads without its color: a sign and a word
    await expect(within(canvasElement).getByText('+81 %')).toBeVisible();
    await expect(within(canvasElement).getByText(/up\./)).toBeVisible();
  },
};

export const GainInDark: Story = { ...Gain, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** A quote under the price paid: the minus sign and the arrow down say it without the color */
export const Loss: Story = {
  args: {
    paid: tempierRose.price.paid,
    quote: tempierRose.price.quote,
    paidText: '32 €',
    quoteText: '29 €',
    gapText: '−9 %',
  },
  render: (args) => ({
    components: { DkPrice: price },
    setup: () => ({ args }),
    template: `<DkPrice v-bind="args">
      <p class="text-xs text-muted">−3 € a bottle, down. Market quote of 2 November, Wine-Searcher.</p>
    </DkPrice>`,
  }),
};

export const LossInDark: Story = { ...Loss, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** No market quotes this bottle: N/A is an information, with the action that estimates it */
export const NotQuoted: Story = {
  args: { paid: monkey47.price.paid, quote: undefined, paidText: '39 €', quoteText: 'N/A', gapText: undefined },
  render: (args) => ({
    components: { DkPrice: price, UButton },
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

export const NotQuotedInDark: Story = { ...NotQuoted, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
