import type { DefineComponent } from 'vue';
import UBadge from '@nuxt/ui/components/Badge.vue';
import UButton from '@nuxt/ui/components/Button.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, fn, userEvent, within } from 'storybook/test';
import { bottleFormats, drinkingWindowPhaseOf, drinkingWindowPhases } from '../../config/vocabulary.ts';
import type { Bottle } from '../../stories/fixture.ts';
import { jacquesson746, lagavulin16, pontetCanet, tarasBoulba } from '../../stories/fixture.ts';
import DkDrinkHeader from './DkDrinkHeader.vue';
import type { DkDrinkHeaderProps } from './types.ts';

// The type-aware lint reads no .vue file: its props type stands for the component
const drinkHeader = DkDrinkHeader as unknown as DefineComponent<DkDrinkHeaderProps>;

const YEAR = 2026;
const PHASE_WORDS = { 'keep': 'Keep', 'drink': 'Drink', 'peak': 'Peak', 'drink-soon': 'Drink soon' };

// The texts the app would give from its catalog
function headerOf(bottle: Bottle) {
  const phase = bottle.window ? drinkingWindowPhaseOf(bottle.window, YEAR) : undefined;

  return {
    props: {
      family: bottle.family,
      type: bottle.type,
      label: bottle.vintage ? `${bottle.name} ${String(bottle.vintage)}` : bottle.name,
      producer: bottle.producer,
      backLabel: 'Back to the cellar',
    },
    kicker: bottle.appellation ?? bottle.region,
    badges: [
      `${String(bottle.abv)} %`,
      `${String(bottleFormats[bottle.format] * 100)} cl`,
      `${String(bottle.quantity)} in the cellar`,
    ],
    status: phase && { ...drinkingWindowPhases[phase], label: PHASE_WORDS[phase] },
  };
}

const TEMPLATE = `<DkDrinkHeader v-bind="{ ...args, ...header.props }" @back="onBack">
  <template #kicker>{{ header.kicker }}</template>
  <template #badges>
    <UBadge v-for="badge in header.badges" :key="badge" :label="badge" color="neutral" variant="soft" />
    <UBadge v-if="header.status" v-bind="header.status" variant="subtle" />
  </template>
  <template #actions>
    <UButton icon="i-lucide-share" aria-label="Share" color="neutral" variant="soft" class="rounded-full" />
  </template>
</DkDrinkHeader>`;

const onBack = fn();

const meta = {
  title: 'DrinkIt/Identity/DkDrinkHeader',
  component: drinkHeader,
  parameters: {
    docs: {
      story: { height: '320px' },
      description: {
        component: `The top of the page of a bottle: its glass in the color of its family, its appellation above, its
name as the only heading of the page, its producer, its badges, and the way back.

- **\`collapsed\`** as the page scrolls: a bar that keeps the name, the glass and the actions.
- **The badges** say the type, strength, format, quantity and status, the status in a word and an icon, never a color
  alone.
- **Not for** a list or a grid, which take \`DkDrinkCard\`, nor a page without a bottle, such as a moment.`,
      },
    },
  },
  args: { ...headerOf(pontetCanet).props, class: 'max-w-md' },
  render: (args) => ({
    components: { DkDrinkHeader: drinkHeader, UBadge, UButton },
    setup: () => ({ args, header: headerOf(pontetCanet), onBack }),
    template: TEMPLATE,
  }),
} satisfies Meta<typeof drinkHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('heading', { level: 1, name: 'Château Pontet-Canet 2016' })).toBeVisible();
    await expect(canvas.getByText('Drink')).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: 'Back to the cellar' }));
    await expect(onBack).toHaveBeenCalled();
  },
};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** The hero takes the color of the family of the bottle */
export const Families: Story = {
  parameters: { docs: { story: { height: '1180px' } } },
  render: (args) => ({
    components: { DkDrinkHeader: drinkHeader, UBadge, UButton },
    setup: () => ({ args, headers: [pontetCanet, jacquesson746, lagavulin16, tarasBoulba].map(headerOf), onBack }),
    // In the main content, where a page puts it: four headers at the top of a page would be four banners
    template: `<main class="grid gap-4">${TEMPLATE.replace('<DkDrinkHeader ', '<DkDrinkHeader v-for="header in headers" :key="header.props.label" ')}</main>`,
  }),
};

export const FamiliesInDark: Story = { ...Families, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** The bar the header shrinks to as the page scrolls */
export const Collapsed: Story = {
  parameters: { docs: { story: { height: '120px' } } },
  args: { collapsed: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('heading', { level: 1, name: 'Château Pontet-Canet 2016' })).toBeVisible();
    await expect(canvas.queryByText('Château Pontet-Canet')).toBeNull();
  },
};

export const CollapsedInDark: Story = { ...Collapsed, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('heading')).toBeNull();
  },
};

export const LoadingInDark: Story = { ...Loading, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
