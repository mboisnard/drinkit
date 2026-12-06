import UFormField from '@nuxt/ui/components/FormField.vue';
import UProgress from '@nuxt/ui/components/Progress.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/progress';

const meta = {
  title: 'Nuxt UI/Feedback/Progress',
  component: UProgress,
  parameters: {
    docs: {
      description: {
        component: `How far a task has gone, such as an import of bottles, or how full a cellar is.

- **No value** while the end is unknown: the bar moves without a figure.
- **\`status\`** writes the percentage above the bar.
- **Not for** content that loads, which a \`Skeleton\` shows in its place.

[Every prop of the Progress of Nuxt UI](https://ui.nuxt.com/docs/components/progress), with its examples.`,
      },
    },
  },
  args: { modelValue: 70, status: true, class: 'w-80' },
} satisfies Meta<typeof UProgress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

// Its name comes from get-value-label, the percentage by default: an aria-label would land on its wrapper
export const Indeterminate: Story = showcase({ UProgress }, `
<UProgress :get-value-label="() => 'Import of the bottles'" class="w-80" />
`);

export const Colors: Story = {
  ...showcase({ UFormField, UProgress }, `
<UFormField v-for="color in colors" :key="color" :label="color">
  <UProgress :color :model-value="60" class="w-80" />
</UFormField>
`, { height: '460px', layout: 'grid gap-3', setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
