import type { DefineComponent } from 'vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';
import type { PairingStrength } from '../../config/taste.ts';
import { lambBottles, pontetCanetDishes } from '../../stories/fixture.ts';
import DkPairing from './DkPairing.vue';
import type { DkPairingProps } from './types.ts';

// The type-aware lint reads no .vue file: its props type stands for the component
const pairing = DkPairing as unknown as DefineComponent<DkPairingProps>;

const STRENGTHS: Record<PairingStrength, string> = { clear: 'Clear', strong: 'Strong', subtle: 'Subtle' };

const meta = {
  title: 'DrinkIt/Cooking and alerts/DkPairing',
  component: pairing,
  parameters: {
    docs: {
      story: { height: '240px' },
      description: {
        component: `What goes together: the dishes for a bottle, or the bottles of the cellar for a dish, each a link
with the word of its strength and three segments that draw it.

- **The app orders the list**: the bottles of the cellar first, then from the clearest pairing to the most subtle.
- **It describes**, it never ranks one pairing as the one to choose nor urges the user to drink.
- **A pairing an AI wrote** takes a \`DkAiLabel\` beside the title of the list.
- **Not for** a purchase advice, which the assistant gives.`,
      },
    },
  },
  args: {
    label: 'Goes with',
    items: pontetCanetDishes.map((dish) => ({
      id: dish.id,
      label: dish.name,
      to: `/dishes/${dish.id}`,
      food: dish.food,
      strength: dish.strength,
      strengthLabel: STRENGTHS[dish.strength],
    })),
    class: 'w-96',
  },
} satisfies Meta<typeof pairing>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The dishes that go with a bottle */
export const Dishes: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('link', { name: 'Roast lamb Clear' })).toBeVisible();
  },
};

export const DishesInDark: Story = { ...Dishes, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** The bottles of the cellar that go with a dish */
export const Bottles: Story = {
  args: {
    label: 'In your cellar',
    items: lambBottles.map(({ bottle, strength }) => ({
      id: bottle.id,
      label: bottle.vintage ? `${bottle.producer} ${String(bottle.vintage)}` : bottle.name,
      to: `/bottles/${bottle.id}`,
      family: bottle.family,
      type: bottle.type,
      description: `${String(bottle.quantity)} in your cellar`,
      strength,
      strengthLabel: STRENGTHS[strength],
    })),
  },
};

export const BottlesInDark: Story = { ...Bottles, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

export const Empty: Story = {
  args: { items: [] },
  render: (args) => ({
    components: { DkPairing: pairing },
    setup: () => ({ args }),
    template: '<DkPairing v-bind="args"><template #empty><p class="text-sm text-muted">No pairing known</p></template></DkPairing>',
  }),
};

export const EmptyInDark: Story = { ...Empty, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

export const Loading: Story = { args: { loading: true } };

export const LoadingInDark: Story = { ...Loading, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
