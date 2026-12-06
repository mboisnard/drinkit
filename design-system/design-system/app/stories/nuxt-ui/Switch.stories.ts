import type { DefineComponent } from 'vue';
import type { SwitchProps } from '@nuxt/ui';
import USwitch from '@nuxt/ui/components/Switch.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/switch';

const meta = {
  title: 'Nuxt UI/Forms/Switch',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: USwitch as unknown as DefineComponent<SwitchProps>,
  parameters: {
    docs: {
      description: {
        component: `A setting that applies at once, such as an alert before the end of a drinking window.

- **\`loading\`** while the backend saves the setting.
- **Not for** an option of a form sent later, which is a \`Checkbox\`.

[Every prop of the Switch of Nuxt UI](https://ui.nuxt.com/docs/components/switch), with its examples.`,
      },
    },
  },
  args: { label: 'Alert me before the end of the window' },
} satisfies Meta<DefineComponent<SwitchProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = showcase({ USwitch }, `
<USwitch label="On" default-value />
<USwitch label="Off" />
<USwitch label="Saving" default-value loading />
<USwitch label="Disabled" disabled />
`, { height: '180px', layout: 'grid gap-3' });

export const Colors: Story = {
  ...showcase({ USwitch }, `
<USwitch v-for="color in colors" :key="color" :color :label="color" default-value />
`, { height: '240px', layout: 'grid gap-3', setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
