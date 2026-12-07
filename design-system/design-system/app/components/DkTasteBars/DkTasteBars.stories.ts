import type { DefineComponent } from 'vue';
import UButton from '@nuxt/ui/components/Button.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';
import { provideDensity } from '../../composables/useDensity.ts';
import { lagavulin16, pontetCanet } from '../../stories/fixture.ts';
import type { TasteLine } from '../../stories/fixture.ts';
import DkTasteBars from './DkTasteBars.vue';
import type { DkTasteBarsProps, TasteBarsRow } from './types.ts';

// The type-aware lint reads no .vue file: its props type stands for the component
const tasteBars = DkTasteBars as unknown as DefineComponent<DkTasteBarsProps>;

// The words the catalog of the app gives the two ends of each axis
const ENDS: Record<TasteLine['axis'], [string, string]> = {
  body: ['Light', 'Full-bodied'],
  tannin: ['Supple', 'Tannic'],
  sweetness: ['Dry', 'Sweet'],
  acidity: ['Round', 'Crisp'],
  peat: ['Unpeated', 'Peated'],
  smoke: ['Unsmoked', 'Smoky'],
  wood: ['Unoaked', 'Woody'],
  bitterness: ['Soft', 'Bitter'],
};

// Two ends for a wine or a beer, the word of its intensity for a spirit
function rowsOf(taste: TasteLine[], bipolar: boolean): TasteBarsRow[] {
  return taste.map(({ axis, bottle, mine, community }) => {
    const [low, high] = ENDS[axis];
    const you = mine === undefined ? '' : `; you, ${String(mine)}`;

    return {
      start: bipolar ? low : high,
      end: bipolar ? high : undefined,
      value: bottle,
      mine,
      community,
      valueText: `${high}, ${String(bottle)} out of 100${you}`,
    };
  });
}

const meta = {
  title: 'DrinkIt/Characteristics and taste/DkTasteBars',
  component: tasteBars,
  parameters: {
    docs: {
      story: { height: '300px' },
      description: {
        component: `The taste of a bottle against the taste of the user and the range of the community: a circle for the
bottle, a diamond for the user, a band for the middle half of the community, and always a sentence that compares.

- **\`summary\`** is required: without it, nothing renders. It is the comparison a screen reader hears first.
- **A row with \`end\`** goes from one word to the other, as for a wine or a beer; without it, it is an intensity out of
  100, as for a whisky. Its \`valueText\` names the bar.
- **No row**: too few people reviewed it, the summary says so and the slot holds the action.
- **Not for** a characteristic with steps, such as the dosage, which is a \`DkScale\`, nor a rating.`,
      },
    },
  },
  args: {
    summary: 'A little more full-bodied and tannic than what you like.',
    rows: rowsOf(pontetCanet.taste, true),
    family: pontetCanet.family,
    legend: { bottle: 'This bottle', mine: 'Your taste', community: 'Community' },
    class: 'w-80',
  },
} satisfies Meta<typeof tasteBars>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('img', { name: 'Full-bodied, 82 out of 100; you, 70' })).toBeVisible();
  },
};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** A spirit: an intensity out of 100 per axis */
export const Intensity: Story = {
  args: {
    summary: 'More peated than what you usually drink.',
    rows: rowsOf(lagavulin16.taste, false),
    family: lagavulin16.family,
  },
};

export const IntensityInDark: Story = { ...Intensity, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** In a list, thin bars and no legend, the density set by the page */
export const Compact: Story = {
  decorators: [() => ({ setup: () => { provideDensity('compact'); }, template: '<story />' })],
};

export const CompactInDark: Story = { ...Compact, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** Too few reviews for a profile: the summary says so, and the slot asks for one */
export const NotEnoughReviews: Story = {
  args: { summary: 'Too few reviews for a reliable profile (3).', rows: [] },
  render: (args) => ({
    components: { DkTasteBars: tasteBars, UButton },
    setup: () => ({ args }),
    template: '<DkTasteBars v-bind="args"><UButton label="Give my review" variant="outline" color="neutral" /></DkTasteBars>',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.queryByRole('img')).toBeNull();
    await expect(canvas.getByRole('button', { name: 'Give my review' })).toBeVisible();
  },
};

export const NotEnoughReviewsInDark: Story = { ...NotEnoughReviews, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** While the profile loads */
export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('img')).toBeNull();
  },
};

export const LoadingInDark: Story = { ...Loading, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** No summary, no bars: a profile never shows without the sentence that reads it */
export const WithoutSummary: Story = {
  tags: ['!dev', '!autodocs'],
  args: { summary: '' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('img')).toBeNull();
    await expect(within(canvasElement).queryByText('This bottle')).toBeNull();
  },
};
