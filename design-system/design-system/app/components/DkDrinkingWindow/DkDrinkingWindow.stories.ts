import type { DefineComponent } from 'vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';
import DkDrinkingWindow from './DkDrinkingWindow.vue';
import type { DkDrinkingWindowProps } from './types.ts';

// The type-aware lint reads no .vue file: its props type stands for the component
const drinkingWindow = DkDrinkingWindow as unknown as DefineComponent<DkDrinkingWindowProps>;

const LABEL = 'Keep until 2025, drink from 2026 to 2030, at its peak from 2031 to 2040, drink soon until 2045';

const meta = {
  title: 'DrinkIt/Time and value/DkDrinkingWindow',
  component: drinkingWindow,
  parameters: {
    docs: {
      description: {
        component: `Where a bottle stands in its drinking window: a timeline of its years, each in the color of its phase,
keep, drink, peak and drink soon, the year given marked, and the word of its phase.

- **\`label\`** says the whole timeline in a sentence, each phase with its years: the timeline is an image it names.
- **\`phaseLabel\`** is the word of the phase of \`year\`, \`drinkingWindowPhaseOf\` of \`config/vocabulary\` gives its key.
- **Not for** a beer and the date to drink it by, nor a sealed spirit, which has no window.`,
      },
    },
  },
  args: {
    window: { from: 2026, peakFrom: 2031, peakTo: 2040, to: 2045 },
    year: 2027,
    since: 2016,
    phaseLabel: 'Drink',
    label: LABEL,
    class: 'w-80',
  },
} satisfies Meta<typeof drinkingWindow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('img', { name: LABEL })).toBeVisible();
    await expect(canvas.getByText('Drink')).toBeVisible();
  },
};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** The same bottle in each phase: only the year marked and the word change */
export const Phases: Story = {
  parameters: { docs: { story: { height: '420px' } } },
  render: (args) => ({
    components: { DkDrinkingWindow: drinkingWindow },
    setup: () => ({ args, years: { 'Keep': 2022, 'Drink': 2027, 'Peak': 2035, 'Drink soon': 2043 } }),
    template: `<div class="grid w-80 gap-6">
      <DkDrinkingWindow v-for="(year, phase) in years" :key="phase" v-bind="args" :year :phase-label="phase" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    for (const phase of ['Keep', 'Drink', 'Peak', 'Drink soon']) {
      await expect(canvas.getByText(phase)).toBeVisible();
    }
  },
};

export const PhasesInDark: Story = { ...Phases, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** A bottle forgotten past its window: the timeline stretches to the year marked */
export const PastItsWindow: Story = {
  args: { year: 2048, phaseLabel: 'Drink soon' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByText('Drink soon')).toBeVisible();
    await expect(canvas.getByText('2048')).toBeVisible();
  },
};

export const PastItsWindowInDark: Story = { ...PastItsWindow, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
