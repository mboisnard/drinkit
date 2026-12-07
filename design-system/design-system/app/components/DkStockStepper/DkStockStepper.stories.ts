import { computed, ref } from 'vue';
import type { DefineComponent } from 'vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, userEvent, within } from 'storybook/test';
import { pontetCanet } from '../../stories/fixture.ts';
import DkStockStepper from './DkStockStepper.vue';
import type { DkStockStepperProps } from './types.ts';

// The type-aware lint reads no .vue file: its props type stands for the component
const stockStepper = DkStockStepper as unknown as DefineComponent<DkStockStepperProps & { modelValue: number }>;

function bottles(quantity: number): string {
  return quantity === 1 ? '1 bottle' : `${String(quantity)} bottles`;
}

const meta = {
  title: 'DrinkIt/Cellar/DkStockStepper',
  component: stockStepper,
  parameters: {
    docs: {
      description: {
        component: `How many bottles of a wine the cellar holds, one less when the user drinks one: − n +, the quantity read
out at each change, and a removal that can always be undone. It composes \`UInputNumber\`.

- **\`label\`** names the field; **\`valueText\`** says the quantity with its unit, read out at each change.
- **After a removal**, \`removedText\` and the \`undoLabel\` button stay until the next change: the undo puts the
  bottle back.
- **The default slot** holds a hint, such as that this is the last bottle.
- **Not for** the state of an open bottle, nor a quantity past 99 or in an import, which is a plain number field.`,
      },
    },
  },
  args: {
    modelValue: pontetCanet.quantity,
    label: 'Bottles of this wine',
    valueText: '',
    removeLabel: 'Remove a bottle',
    addLabel: 'Add a bottle',
    removedText: '1 bottle removed',
    undoLabel: 'Undo',
  },
  render: (args) => ({
    components: { DkStockStepper: stockStepper },
    setup: () => {
      const quantity = ref(args.modelValue);

      return { args, quantity, valueText: computed(() => bottles(quantity.value)) };
    },
    template: '<DkStockStepper v-bind="args" v-model="quantity" :value-text />',
  }),
} satisfies Meta<typeof stockStepper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** A bottle drunk, then put back by the undo */
export const UndoARemoval: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Remove a bottle' }));
    await expect(canvas.getByRole('spinbutton', { name: 'Bottles of this wine' })).toHaveValue('2');
    await expect(canvas.getByText('1 bottle removed')).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: 'Undo' }));
    await expect(canvas.getByRole('spinbutton', { name: 'Bottles of this wine' })).toHaveValue('3');
    await expect(canvas.queryByRole('button', { name: 'Undo' })).toBeNull();
  },
};

export const UndoARemovalInDark: Story = { ...UndoARemoval, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** The last bottle: the slot says what drinking it does */
export const LastBottle: Story = {
  args: { modelValue: 1 },
  render: (args) => ({
    components: { DkStockStepper: stockStepper },
    setup: () => {
      const quantity = ref(args.modelValue);

      return { args, quantity, valueText: computed(() => bottles(quantity.value)) };
    },
    template: `<DkStockStepper v-bind="args" v-model="quantity" :value-text>
      <p class="text-xs text-muted">The last one: once drunk, it turns finished.</p>
    </DkStockStepper>`,
  }),
};

export const LastBottleInDark: Story = { ...LastBottle, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** None left: removing turns off, and the wine stays in the history */
export const Empty: Story = {
  args: { modelValue: 0 },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Remove a bottle' })).toBeDisabled();
  },
};

export const EmptyInDark: Story = { ...Empty, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** The most a stepper counts: adding turns off */
export const Full: Story = {
  args: { modelValue: 99 },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Add a bottle' })).toBeDisabled();
  },
};

export const FullInDark: Story = { ...Full, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
