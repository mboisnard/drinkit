import { ref } from 'vue';
import type { DefineComponent } from 'vue';
import UButton from '@nuxt/ui/components/Button.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, userEvent, within } from 'storybook/test';
import { pontetCanet } from '../../stories/fixture.ts';
import DkRating from './DkRating.vue';
import type { DkRatingProps } from './types.ts';

// The type-aware lint reads no .vue file: its props type stands for the component
const rating = DkRating as unknown as DefineComponent<DkRatingProps & { value?: number }>;

const STARS = ['1 star', '2 stars', '3 stars', '4 stars', '5 stars'];

const meta = {
  title: 'DrinkIt/Characteristics and taste/DkRating',
  component: rating,
  parameters: {
    docs: {
      description: {
        component: `A rating out of 5, the user's own or the community's, drawn as stars: a full, a half and an empty
star differ by their shape, not their color alone.

- **One rating per component**: the user's and the community's sit side by side, never merged.
- **\`valueText\`** says the rating, and the number of reviews for the community: the stars are an image it names.
- **\`mode="input"\`** lets the user pick a rating among five stars, each named by \`starLabels\`.
- **A critic's score** out of 100 shows only quoted, with its source, in the default slot.
- **Not for** a score out of 20 or 100 of its own, a match in percent, nor a ranking of bottles.`,
      },
    },
  },
  args: { value: pontetCanet.rating.mine, label: 'My rating', valueText: '4.5 / 5', class: 'w-56' },
} satisfies Meta<typeof rating>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** The user's rating and the community's, side by side and apart */
export const MineAndCommunity: Story = {
  render: () => ({
    components: { DkRating: rating },
    setup: () => ({ rating: pontetCanet.rating }),
    template: `<div class="flex gap-8">
      <DkRating :value="rating.mine" label="My rating" value-text="4.5 / 5" />
      <DkRating :value="rating.community" label="Community" value-text="4.4 / 5">
        <p class="mt-1 text-xs text-muted">2,310 reviews</p>
      </DkRating>
    </div>`,
  }),
};

export const MineAndCommunityInDark: Story = { ...MineAndCommunity, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** Not rated yet: the text says N/A, and the slot offers to rate */
export const NotRated: Story = {
  args: { value: undefined, valueText: 'N/A' },
  render: (args) => ({
    components: { DkRating: rating, UButton },
    setup: () => ({ args }),
    template: '<DkRating v-bind="args"><UButton label="Rate" variant="link" class="p-0" /></DkRating>',
  }),
};

export const NotRatedInDark: Story = { ...NotRated, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** In a list row: the stars before the value, the label for a screen reader only */
export const Compact: Story = {
  args: { value: pontetCanet.rating.community, label: 'Community', valueText: '4.4 · 2,310 reviews', size: 'sm', class: undefined },
};

export const CompactInDark: Story = { ...Compact, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** A critic's score, quoted with its source under a rating that stays out of 5 */
export const CriticQuoted: Story = {
  args: { value: pontetCanet.rating.community, label: 'Community', valueText: '4.4 / 5' },
  render: (args) => ({
    components: { DkRating: rating },
    setup: () => ({ args }),
    template: '<DkRating v-bind="args"><p class="mt-1 text-xs text-muted">96 / 100 · Revue du vin de France, 2019</p></DkRating>',
  }),
};

export const CriticQuotedInDark: Story = { ...CriticQuoted, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** The user picks a rating: a star a click or the arrow keys away */
export const Input: Story = {
  args: { mode: 'input', value: 3, valueText: 'Pick a star', starLabels: STARS },
  render: (args) => ({
    components: { DkRating: rating },
    setup: () => ({ args, value: ref(args.value) }),
    template: '<DkRating v-bind="args" v-model:value="value" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('radio', { name: '4 stars' }));

    await expect(canvas.getByRole('radio', { name: '4 stars' })).toBeChecked();
  },
};

export const InputInDark: Story = { ...Input, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
