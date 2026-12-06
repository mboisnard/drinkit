import type { DefineComponent } from 'vue';
import type { InputMenuProps } from '@nuxt/ui';
import UFormField from '@nuxt/ui/components/FormField.vue';
import UInputMenu from '@nuxt/ui/components/InputMenu.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/input-menu';

const meta = {
  title: 'Nuxt UI/Forms/InputMenu',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: UInputMenu as unknown as DefineComponent<InputMenuProps>,
  parameters: {
    docs: {
      story: { height: '120px' },
      description: {
        component: `A field that suggests values as the user types, such as the estate of a bottle.

- **Always inside a \`FormField\`**, which gives it its label.
- **\`create-item\`** lets the user add a value the list lacks, such as an estate not known yet.
- **Not for** a closed list, which a \`SelectMenu\` keeps to its values.

[Every prop of the InputMenu of Nuxt UI](https://ui.nuxt.com/docs/components/input-menu), with its examples.`,
      },
    },
  },
  args: {
    items: ['Château Margaux', 'Château Latour', 'Domaine Leflaive', 'Domaine Weinbach'],
    placeholder: 'Château…',
  },
  render: (args) => ({
    components: { UFormField, UInputMenu },
    setup: () => ({ args }),
    // Reka gives the list no name of its own
    template: `<UFormField label="Estate">
      <UInputMenu v-bind="args" :content="{ 'aria-label': 'Estates' }" class="w-64" />
    </UFormField>`,
  }),
} satisfies Meta<DefineComponent<InputMenuProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Colors: Story = {
  ...showcase({ UInputMenu }, `
<UInputMenu v-for="color in colors" :key="color" :color :aria-label="color" :placeholder="color"
  :items="['Château Margaux']" highlight class="w-64" />
`, { height: '400px', layout: 'grid gap-3', setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
