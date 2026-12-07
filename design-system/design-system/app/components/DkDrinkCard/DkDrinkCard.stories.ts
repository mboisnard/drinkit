import type { DefineComponent } from 'vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';
import { provideDensity } from '../../composables/useDensity.ts';
import { drinkingWindowPhaseOf } from '../../config/vocabulary.ts';
import type { DrinkingWindowPhase, DrinkType } from '../../config/vocabulary.ts';
import { huetLeMont, jmBlanc, lagavulin16, laubadeXo, monkey47, pontetCanet, tarasBoulba } from '../../stories/fixture.ts';
import type { Bottle } from '../../stories/fixture.ts';
import DkDrinkCard from './DkDrinkCard.vue';
import type { DkDrinkCardProps } from './types.ts';

// The type-aware lint reads no .vue file: its props type stands for the component
const drinkCard = DkDrinkCard as unknown as DefineComponent<DkDrinkCardProps>;

// The words the catalog of the app gives
const PHASES: Record<DrinkingWindowPhase, string> = {
  'keep': 'Keep',
  'drink': 'Drink',
  'peak': 'At its peak',
  'drink-soon': 'Drink soon',
};
const TYPES: Partial<Record<DrinkType, string>> = {
  'red-wine': 'Red wine',
  'white-wine': 'White wine',
  'single-malt': 'Single malt',
  'agricole-rum': 'Agricole rum',
  'armagnac': 'Armagnac',
  'gin': 'Gin',
  'blonde-beer': 'Blonde beer',
};

function cardOf(bottle: Bottle, year = 2027): DkDrinkCardProps & { quantity: number } {
  const name = bottle.producer === bottle.name ? bottle.name : `${bottle.producer} ${bottle.name}`;
  const phase = bottle.window && drinkingWindowPhaseOf(bottle.window, year);

  return {
    label: bottle.vintage ? `${name} ${String(bottle.vintage)}` : name,
    description: `${bottle.appellation ?? bottle.region} · ${TYPES[bottle.type] ?? bottle.type}`,
    family: bottle.family,
    type: bottle.type,
    status: phase && { phase, label: PHASES[phase] },
    to: `/bottles/${bottle.id}`,
    quantity: bottle.quantity,
  };
}

const meta = {
  title: 'DrinkIt/Identity/DkDrinkCard',
  component: drinkCard,
  parameters: {
    docs: {
      description: {
        component: `A bottle in a list or a grid: the tile of its family, its name, one line of detail, the word of its
phase and, in the \`trailing\` slot, its quantity or its price. Five elements at most, the whole card one link.

- **\`status\`** gives the phase of its window and the word the app names it: the badge takes its color and icon.
- **\`layout="grid"\`** draws a card of a grid; the density of the page, \`provideDensity('compact')\`, a dense row.
- **Not for** a cocktail, an event or a cellar, which are rows of \`DkListRow\`, nor a card inside a card.`,
      },
    },
  },
  args: cardOf(pontetCanet),
} satisfies Meta<typeof drinkCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => ({
    components: { DkDrinkCard: drinkCard },
    setup: () => ({ args }),
    template: `<div class="w-96">
      <DkDrinkCard v-bind="args"><template #trailing>{{ args.quantity }} in cellar</template></DkDrinkCard>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: /Château Pontet-Canet 2016/ });

    await expect(link).toHaveAttribute('href', '/bottles/pontet-canet-2016');
    await expect(within(link).getByText('Drink')).toBeVisible();
    await expect(within(link).getByText('3 in cellar')).toBeVisible();
  },
};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** The same bottle in each phase of its window: the word and its icon change, never the color alone */
export const Statuses: Story = {
  parameters: { docs: { story: { height: '340px' } } },
  render: () => ({
    components: { DkDrinkCard: drinkCard },
    setup: () => ({ cards: [2024, 2027, 2035, 2043].map((year) => cardOf(pontetCanet, year)) }),
    template: `<div class="w-96">
      <DkDrinkCard v-for="card in cards" :key="card.status.phase" v-bind="card">
        <template #trailing>{{ card.quantity }} in cellar</template>
      </DkDrinkCard>
    </div>`,
  }),
};

export const StatusesInDark: Story = { ...Statuses, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** A sealed spirit has no window, so no word of phase, and a bottle no market quotes says so */
export const WithoutWindow: Story = {
  parameters: { docs: { story: { height: '200px' } } },
  render: () => ({
    components: { DkDrinkCard: drinkCard },
    setup: () => ({ whisky: cardOf(lagavulin16), gin: cardOf(monkey47) }),
    template: `<div class="w-96">
      <DkDrinkCard v-bind="whisky"><template #trailing>{{ whisky.quantity }} in cellar</template></DkDrinkCard>
      <DkDrinkCard v-bind="gin"><template #trailing>Quote: N/A</template></DkDrinkCard>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Quote: N/A')).toBeVisible();
  },
};

export const WithoutWindowInDark: Story = { ...WithoutWindow, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** A card of a grid, its tile large */
export const Grid: Story = {
  parameters: { docs: { story: { height: '260px' } } },
  render: () => ({
    components: { DkDrinkCard: drinkCard },
    setup: () => ({ cards: [cardOf(huetLeMont), cardOf(jmBlanc)] }),
    template: `<div class="grid w-96 grid-cols-2 gap-3">
      <DkDrinkCard v-for="card in cards" :key="card.name" v-bind="card" layout="grid">
        <template #trailing>{{ card.quantity }} in cellar</template>
      </DkDrinkCard>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('link')).toHaveLength(2);
  },
};

export const GridInDark: Story = { ...Grid, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** A dense desktop list, the density set by the page */
export const Compact: Story = {
  parameters: { docs: { story: { height: '200px' } } },
  decorators: [() => ({ setup: () => { provideDensity('compact'); }, template: '<story />' })],
  render: () => ({
    components: { DkDrinkCard: drinkCard },
    setup: () => ({ cards: [lagavulin16, tarasBoulba, laubadeXo].map((bottle) => cardOf(bottle)) }),
    template: `<div class="w-96">
      <DkDrinkCard v-for="card in cards" :key="card.name" v-bind="card">
        <template #trailing>{{ card.quantity }}</template>
      </DkDrinkCard>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('link')).toHaveLength(3);
  },
};

export const CompactInDark: Story = { ...Compact, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** While the drink loads, in a list and in a grid */
export const Loading: Story = {
  parameters: { docs: { story: { height: '320px' } } },
  render: () => ({
    components: { DkDrinkCard: drinkCard },
    setup: () => ({ card: cardOf(pontetCanet) }),
    template: `<div class="grid w-96 gap-3">
      <DkDrinkCard v-bind="card" loading />
      <DkDrinkCard v-bind="card" layout="grid" loading class="w-44" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('link')).toBeNull();
  },
};

export const LoadingInDark: Story = { ...Loading, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
