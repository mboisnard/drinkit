import type { DefineComponent } from 'vue';
import type { InputTagsProps } from '@nuxt/ui';
import UFormField from '@nuxt/ui/components/FormField.vue';
import UInputTags from '@nuxt/ui/components/InputTags.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/input-tags';

const meta = {
  title: 'Nuxt UI/Forms/InputTags',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: UInputTags as unknown as DefineComponent<InputTagsProps>,
  parameters: {
    docs: {
      description: {
        component: `Free words the user adds one by one, such as the aromas noted at a tasting.

- **Always inside a \`FormField\`**, which gives it its label.
- **Enter adds a tag**, Backspace removes the last one.
- **Not for** values from a known list, which an \`InputMenu\` with \`multiple\` suggests.

[Every prop of the InputTags of Nuxt UI](https://ui.nuxt.com/docs/components/input-tags), with its examples.`,
      },
    },
  },
  args: { defaultValue: ['Cherry', 'Leather'], placeholder: 'Add an aroma' },
  render: (args) => ({
    components: { UFormField, UInputTags },
    setup: () => ({ args }),
    template: '<UFormField label="Aromas"><UInputTags v-bind="args" class="w-80" /></UFormField>',
  }),
} satisfies Meta<DefineComponent<InputTagsProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Colors: Story = {
  ...showcase({ UInputTags }, `
<UInputTags v-for="color in colors" :key="color" :color :aria-label="color" :placeholder="color"
  :default-value="['Cherry']" highlight class="w-80" />
`, { height: '400px', layout: 'grid gap-3', setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
