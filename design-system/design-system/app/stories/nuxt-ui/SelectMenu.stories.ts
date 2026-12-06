import type { DefineComponent } from 'vue';
import type { SelectMenuProps } from '@nuxt/ui';
import UFormField from '@nuxt/ui/components/FormField.vue';
import USelectMenu from '@nuxt/ui/components/SelectMenu.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/select-menu';

const meta = {
  title: 'Nuxt UI/Forms/SelectMenu',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: USelectMenu as unknown as DefineComponent<SelectMenuProps>,
  parameters: {
    docs: {
      story: { height: '320px' },
      description: {
        component: `A choice among a long list of known values, with a search, such as the region of a wine.

- **Always inside a \`FormField\`**, which gives it its label.
- **\`multiple\`** keeps several values, such as the grapes of a blend.
- **Not for** a handful of values, which a \`Select\` shows at once, nor a value the user may invent, which an
  \`InputMenu\` takes.

[Every prop of the SelectMenu of Nuxt UI](https://ui.nuxt.com/docs/components/select-menu), with its examples.`,
      },
    },
  },
  args: {
    items: ['Alsace', 'Bordeaux', 'Bourgogne', 'Champagne', 'Loire', 'Rhône'],
    defaultValue: 'Bourgogne',
    portal: false,
    defaultOpen: true,
  },
  render: (args) => ({
    components: { UFormField, USelectMenu },
    setup: () => ({ args }),
    template: '<UFormField label="Region"><USelectMenu v-bind="args" class="w-56" /></UFormField>',
  }),
} satisfies Meta<DefineComponent<SelectMenuProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Colors: Story = {
  ...showcase({ USelectMenu }, `
<USelectMenu v-for="color in colors" :key="color" :color :aria-label="color" :placeholder="color"
  :items="['Alsace', 'Loire']" highlight class="w-56" />
`, { height: '400px', layout: 'grid gap-3', setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
