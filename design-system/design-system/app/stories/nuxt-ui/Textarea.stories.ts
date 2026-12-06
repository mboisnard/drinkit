import type { DefineComponent } from 'vue';
import type { TextareaProps } from '@nuxt/ui';
import UFormField from '@nuxt/ui/components/FormField.vue';
import UTextarea from '@nuxt/ui/components/Textarea.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/textarea';

const meta = {
  title: 'Nuxt UI/Forms/Textarea',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: UTextarea as unknown as DefineComponent<TextareaProps>,
  parameters: {
    docs: {
      story: { height: '140px' },
      description: {
        component: `A free text of several lines, such as the notes of a tasting.

- **Always inside a \`FormField\`**, which gives it its label and its hint.
- **\`autoresize\`** grows it with its text, up to \`maxrows\`.
- **Not for** one line, which is an \`Input\`.

[Every prop of the Textarea of Nuxt UI](https://ui.nuxt.com/docs/components/textarea), with its examples.`,
      },
    },
  },
  args: { placeholder: 'Ripe fruit, a long finish.', rows: 3 },
  render: (args) => ({
    components: { UFormField, UTextarea },
    setup: () => ({ args }),
    template: '<UFormField label="Tasting notes"><UTextarea v-bind="args" class="w-80" /></UFormField>',
  }),
} satisfies Meta<DefineComponent<TextareaProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = showcase({ UTextarea }, `
<UTextarea placeholder="Outline" aria-label="Outline" :rows="2" />
<UTextarea placeholder="Soft" aria-label="Soft" variant="soft" :rows="2" />
<UTextarea placeholder="Subtle" aria-label="Subtle" variant="subtle" :rows="2" />
<UTextarea placeholder="Ghost" aria-label="Ghost" variant="ghost" :rows="2" />
`, { height: '330px', layout: 'grid max-w-sm gap-3' });

export const Colors: Story = {
  ...showcase({ UTextarea }, `
<UTextarea v-for="color in colors" :key="color" :color :aria-label="color" :placeholder="color" :rows="1" highlight />
`, { height: '400px', layout: 'grid max-w-sm gap-3', setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
