import type { DefineComponent } from 'vue';
import UButton from '@nuxt/ui/components/Button.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';
import { provideDensity } from '../../composables/useDensity.ts';
import { cellars } from '../../stories/fixture.ts';
import DkListRow from './DkListRow.vue';
import type { DkListRowProps } from './types.ts';

// The type-aware lint reads no .vue file: its props type stands for the component
const listRow = DkListRow as unknown as DefineComponent<DkListRowProps>;

const [paris] = cellars;

const meta = {
  title: 'DrinkIt/Identity/DkListRow',
  component: listRow,
  parameters: {
    docs: {
      description: {
        component: `The row of a list, without a card: a rule under it, one link across it, a value on the right and an
action out of the link. The rows of a cellar, a guest, an ingredient or a wish are recipes of it.

- **Its slots** \`leading\`, \`title\`, \`meta\`, \`value\` and \`action\` hold what the row shows.
- **\`to\`** makes the whole row but its action one link; the action stays a named button of its own.
- **The density** of the page, \`provideDensity('compact')\`, makes it 48 px high instead of 68.
- **Not for** a bottle, which is a \`DkDrinkCard\`, nor a table sorted by column, which is a \`UTable\`.`,
      },
    },
  },
  args: { to: '/cellars/paris' },
  render: (args) => ({
    components: { DkListRow: listRow, UButton },
    setup: () => ({ args, cellar: paris }),
    template: `<div class="w-96">
      <DkListRow v-bind="args">
        <template #title>{{ cellar.name }}</template>
        <template #meta>{{ cellar.places.join(' · ') }} · {{ cellar.bottles }} bottles</template>
        <template #value>{{ cellar.value }} €</template>
        <template #action><UButton icon="i-lucide-ellipsis" color="neutral" variant="ghost" aria-label="Actions on Paris" /></template>
      </DkListRow>
    </div>`,
  }),
} satisfies Meta<typeof listRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('link', { name: /Paris/ })).toHaveAttribute('href', '/cellars/paris');
    await expect(canvas.getByRole('button', { name: 'Actions on Paris' })).toBeVisible();
  },
};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** In a dense desktop list, set by the page */
export const Compact: Story = {
  decorators: [() => ({ setup: () => { provideDensity('compact'); }, template: '<story />' })],
};

export const CompactInDark: Story = { ...Compact, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** While the row loads: a skeleton of its height, no link yet */
export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('link')).toBeNull();
  },
};

export const LoadingInDark: Story = { ...Loading, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
