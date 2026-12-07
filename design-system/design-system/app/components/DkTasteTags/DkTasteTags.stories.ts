import type { DefineComponent } from 'vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { aromaGroupOf, pontetCanetDishes, lagavulin16, pontetCanet } from '../../stories/fixture.ts';
import DkTasteTags from './DkTasteTags.vue';
import type { DkTasteTagsProps, TasteTag } from './types.ts';

// The type-aware lint reads no .vue file: its props type, with its v-model, stands for the component
const tasteTags = DkTasteTags as unknown as DefineComponent<DkTasteTagsProps & { modelValue?: string[] }>;

function tagsOf(aromas: string[], mine: string[] = []): TasteTag[] {
  return aromas.map((aroma) => ({
    value: aroma,
    label: aroma.replace(/^./, (first) => first.toUpperCase()),
    group: aromaGroupOf[aroma],
    mine: mine.includes(aroma),
  }));
}

const AROMAS = tagsOf(pontetCanet.aromas);

const meta = {
  title: 'DrinkIt/Characteristics and taste/DkTasteTags',
  component: tasteTags,
  parameters: {
    docs: {
      story: { height: '160px' },
      description: {
        component: `The dominant aromas of a bottle, or the dishes it goes with, each a word with the pictogram of its
group: three to five, the others in a drawer.

- **\`mine\`** marks a tag the user noted, tonal and checked: the color never says it alone.
- **\`mode="picker"\`** lets the user choose tags, each a button that says whether it is pressed, in \`v-model\`.
- **A tag an AI read** takes a \`DkAiLabel\` « To verify » beside the list.
- **Not for** a flavor measured on a scale, which is a \`DkScale\` or a \`DkTasteBars\`.`,
      },
    },
  },
  args: { kind: 'aroma', items: AROMAS, label: 'Aromas', max: 3, moreLabel: '+2 · See all' },
} satisfies Meta<typeof tasteTags>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole('list', { name: 'Aromas' });

    await expect(within(list).getAllByRole('listitem')).toHaveLength(4);
  },
};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** The button opens every tag in a drawer */
export const AllInDrawer: Story = {
  parameters: { docs: { story: { height: '360px' } } },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: '+2 · See all' }));

    // The drawer shows once it has opened, in a portal
    await waitFor(async () => {
      await expect(within(canvasElement.ownerDocument.body).getByText('Violet')).toBeVisible();
    });
  },
};

export const AllInDrawerInDark: Story = { ...AllInDrawer, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** The tags the user noted, tonal and checked */
export const Mine: Story = {
  args: { items: tagsOf(lagavulin16.aromas, ['peat smoke', 'iodine']), max: 5 },
};

export const MineInDark: Story = { ...Mine, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

export const Foods: Story = {
  args: {
    kind: 'food',
    label: 'Goes with',
    items: pontetCanetDishes.map((dish) => ({ value: dish.id, label: dish.name, group: dish.food })),
  },
};

export const FoodsInDark: Story = { ...Foods, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** A click presses a tag, a second releases it */
export const Picker: Story = {
  args: { mode: 'picker', modelValue: ['cedar'] },
  play: async ({ canvasElement }) => {
    const blackcurrant = within(canvasElement).getByRole('button', { name: 'Blackcurrant' });

    await expect(blackcurrant).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(blackcurrant);
    await expect(blackcurrant).toHaveAttribute('aria-pressed', 'true');
  },
};

export const PickerInDark: Story = { ...Picker, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

export const Empty: Story = {
  args: { items: [] },
  render: (args) => ({
    components: { DkTasteTags: tasteTags },
    setup: () => ({ args }),
    template: '<DkTasteTags v-bind="args"><template #empty><p class="text-sm text-muted">No aroma noted yet</p></template></DkTasteTags>',
  }),
};

export const EmptyInDark: Story = { ...Empty, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

export const Loading: Story = { args: { loading: true } };

export const LoadingInDark: Story = { ...Loading, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
