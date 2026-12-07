import type { DefineComponent } from 'vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, userEvent, within } from 'storybook/test';
import { oldFashionedSteps } from '../../stories/fixture.ts';
import DkRecipeSteps from './DkRecipeSteps.vue';
import type { DkRecipeStepsProps } from './types.ts';

// The type-aware lint reads no .vue file: its props type, with its v-model, stands for the component
const recipeSteps = DkRecipeSteps as unknown as DefineComponent<DkRecipeStepsProps & { step?: number }>;

const meta = {
  title: 'DrinkIt/Cooking and alerts/DkRecipeSteps',
  component: recipeSteps,
  parameters: {
    docs: {
      story: { height: '280px' },
      description: {
        component: `The method of a cocktail or a dish: its numbered steps with their durations, listed, or one at a time
while the user makes it.

- **\`mode="guided"\`** shows one step, its number large, and moves with Previous and Next, the step in
  \`v-model:step\`; the \`progress\` slot writes where the user stands, read aloud as it changes.
- **A duration is a word**, such as 30 s, never an icon alone.
- **It describes a recipe**: no quantity to drink, nothing that urges the user to.
- **Not for** the events of a moment in time, which are a \`UTimeline\`.`,
      },
    },
  },
  args: { steps: oldFashionedSteps, label: 'Method', class: 'w-96' },
  render: (args) => ({
    components: { DkRecipeSteps: recipeSteps },
    setup: () => ({ args }),
    template: `<DkRecipeSteps v-bind="args">
      <template #progress="{ step, total }">Step {{ step + 1 }} of {{ total }}</template>
      <template #empty><p class="text-sm text-muted">Method not given</p></template>
    </DkRecipeSteps>`,
  }),
} satisfies Meta<typeof recipeSteps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** One step at a time: Next moves on, the last step ends with Done */
export const Guided: Story = {
  args: { mode: 'guided', step: 2, previousLabel: 'Previous', nextLabel: 'Next', doneLabel: 'Done' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByText('Step 3 of 4')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await expect(canvas.getByText('Step 4 of 4')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Done' })).toBeVisible();
  },
};

export const GuidedInDark: Story = { ...Guided, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

export const Empty: Story = {
  args: { steps: [] },
};

export const EmptyInDark: Story = { ...Empty, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

export const Loading: Story = { args: { loading: true } };

export const LoadingInDark: Story = { ...Loading, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
