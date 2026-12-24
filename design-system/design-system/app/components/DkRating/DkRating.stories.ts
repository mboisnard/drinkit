import UButton from '@nuxt/ui/components/Button.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, userEvent, within } from 'storybook/test';
import { pontetCanet } from '../../stories/fixture.ts';
import DkRating from './DkRating.vue';

const VALUES = [
  '0.5 star', '1 star', '1.5 stars', '2 stars', '2.5 stars', '3 stars', '3.5 stars', '4 stars', '4.5 stars', '5 stars',
];

const meta = {
  title: 'DrinkIt/Characteristics and taste/DkRating',
  tags: ['beta'],
  component: DkRating,
  parameters: {
    docs: {
      description: {
        component: `A rating out of 5, the user's own or the community's, drawn as stars: a full, a half and an empty
star differ by their shape, not their color alone.

- **One rating per component**: the user's and the community's sit side by side, never merged.
- **\`valueText\`** says the rating, and the number of reviews for the community: the stars are an image it names.
- **\`mode="input"\`** lets the user pick a rating by half points, from 0.5 to 5, each value named by \`valueLabels\`.
- **A critic's score** out of 100 shows only quoted, with its source, in the default slot.
- **Not for** a score out of 20 or 100 of its own, a match in percent, nor a ranking of bottles.`,
      },
    },
  },
  args: { value: pontetCanet.rating.mine, label: 'My rating', valueText: '4.5 / 5', class: 'w-56' },
} satisfies Meta<typeof DkRating>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** The user's rating and the community's, side by side and apart */
export const MineAndCommunity: Story = {
  render: () => ({
    components: { DkRating },
    setup: () => ({ rating: pontetCanet.rating }),
    template: `<div class="flex gap-8">
      <DkRating :value="rating.mine" label="My rating" value-text="4.5 / 5" />
      <DkRating :value="rating.community" label="Community" value-text="4.4 / 5">
        <p class="mt-1 text-xs text-muted">2,310 reviews</p>
      </DkRating>
    </div>`,
  }),
};

/** Not rated yet: the text says N/A, and the slot offers to rate */
export const NotRated: Story = {
  args: { value: undefined, valueText: 'N/A' },
  render: (args) => ({
    components: { DkRating, UButton },
    setup: () => ({ args }),
    template: '<DkRating v-bind="args"><UButton label="Rate" variant="link" class="p-0" /></DkRating>',
  }),
};

/** In a list row: the stars before the value, the label for a screen reader only */
export const Compact: Story = {
  args: { value: pontetCanet.rating.community, label: 'Community', valueText: '4.4 · 2,310 reviews', size: 'sm', class: undefined },
};

/** A critic's score, quoted with its source under a rating that stays out of 5 */
export const CriticQuoted: Story = {
  args: { value: pontetCanet.rating.community, label: 'Community', valueText: '4.4 / 5' },
  render: (args) => ({
    components: { DkRating },
    setup: () => ({ args }),
    template: '<DkRating v-bind="args"><p class="mt-1 text-xs text-muted">96 / 100 · Revue du vin de France, 2019</p></DkRating>',
  }),
};

/** The user picks a rating: the left half of a star gives its half point, the arrow keys move by half a point */
export const Input: Story = {
  args: { mode: 'input', value: 3, valueText: '3 / 5', valueLabels: VALUES, class: 'w-64' },
  render: (args) => ({
    components: { DkRating },
    setup: () => ({ args }),
    template: `<DkRating v-bind="args" v-model:value="args.value" :value-text="args.value + ' / 5'" />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // The name of a value sits in its half of the star, the left half of the 4th one here
    await userEvent.click(canvas.getByText('3.5 stars'));

    await expect(canvas.getByRole('radio', { name: '3.5 stars' })).toBeChecked();
    await expect(canvas.getByText('3.5 / 5')).toBeVisible();
  },
};
