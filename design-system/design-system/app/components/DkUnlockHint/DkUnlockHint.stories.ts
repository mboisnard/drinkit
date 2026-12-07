import type { DefineComponent } from 'vue';
import UButton from '@nuxt/ui/components/Button.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';
import { ginBottle, ginCocktails } from '../../stories/fixture.ts';
import DkUnlockHint from './DkUnlockHint.vue';
import type { DkUnlockHintProps } from './types.ts';

// The type-aware lint reads no .vue file: its props type stands for the component
const unlockHint = DkUnlockHint as unknown as DefineComponent<DkUnlockHintProps>;

const LABEL = `${ginBottle.name} unlocks ${String(ginCocktails.length)} cocktails`;

const meta = {
  title: 'DrinkIt/Cooking and alerts/DkUnlockHint',
  component: unlockHint,
  parameters: {
    docs: {
      story: { height: '140px' },
      description: {
        component: `On the page of a bottle, the cocktails it makes possible with the rest of the cellar: a sentence, a few
names and a link.

- **Under one cocktail, it renders nothing**: no « 0 cocktail », no empty card.
- **The count is written** in the sentence, never in a mute badge.
- **Not for** a missing ingredient of a cocktail, which its recipe says.`,
      },
    },
  },
  args: {
    count: ginCocktails.length,
    label: LABEL,
    description: ginCocktails.map((cocktail) => cocktail.name).join(', '),
    class: 'w-96',
  },
  render: (args) => ({
    components: { DkUnlockHint: unlockHint, UButton },
    setup: () => ({ args }),
    template: `<DkUnlockHint v-bind="args">
      <template #action><UButton label="See them" variant="outline" color="neutral" to="/cocktails" /></template>
    </DkUnlockHint>`,
  }),
} satisfies Meta<typeof unlockHint>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByText(LABEL)).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'See them' })).toBeVisible();
  },
};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

export const OneCocktail: Story = {
  args: { count: 1, label: `${ginBottle.name} unlocks 1 cocktail`, description: ginCocktails[0]?.name },
};

export const OneCocktailInDark: Story = { ...OneCocktail, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** No cocktail more: nothing renders */
export const None: Story = {
  args: { count: 0 },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByText(LABEL)).toBeNull();
    await expect(canvasElement.textContent.trim()).toBe('');
  },
};

export const NoneInDark: Story = { ...None, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
