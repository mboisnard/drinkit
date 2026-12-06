import type { DefineComponent } from 'vue';
import type { InputProps } from '@nuxt/ui';
import UFormField from '@nuxt/ui/components/FormField.vue';
import UInput from '@nuxt/ui/components/Input.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/input';

const meta = {
  title: 'Nuxt UI/Forms/Input',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: UInput as unknown as DefineComponent<InputProps>,
  parameters: {
    docs: {
      description: {
        component: `A field of one line, such as the name of a cellar or a search.

- **Always inside a \`FormField\`**, which gives it its label, its hint and the error the backend answers.
- **\`outline\`**, the default, in a form; \`soft\` or \`ghost\` for a search in a toolbar.
- **The color** draws the ring once the field is focused or \`highlight\`ed: \`error\` comes from the \`FormField\`.
- **Not for** a choice among known values, which is a \`Select\`.

[Every prop of the Input of Nuxt UI](https://ui.nuxt.com/docs/components/input), with its examples.`,
      },
    },
  },
  args: { placeholder: 'Cave du bas', size: 'md', variant: 'outline' },
  render: (args) => ({
    components: { UFormField, UInput },
    setup: () => ({ args }),
    template: '<UFormField label="Cellar name"><UInput v-bind="args" /></UFormField>',
  }),
} satisfies Meta<DefineComponent<InputProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = showcase({ UInput }, `
<UInput placeholder="Outline" aria-label="Outline" />
<UInput placeholder="Soft" aria-label="Soft" variant="soft" />
<UInput placeholder="Subtle" aria-label="Subtle" variant="subtle" />
<UInput placeholder="Ghost" aria-label="Ghost" variant="ghost" />
<UInput placeholder="None" aria-label="None" variant="none" />
`, { height: '260px', layout: 'grid max-w-sm gap-3' });

export const Colors: Story = {
  ...showcase({ UInput }, `
<UInput v-for="color in colors" :key="color" :color :aria-label="color" :placeholder="color" highlight />
`, { height: '360px', layout: 'grid max-w-sm gap-3', setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const Sizes: Story = showcase({ UInput }, `
<UInput placeholder="xs" aria-label="xs" size="xs" />
<UInput placeholder="sm" aria-label="sm" size="sm" />
<UInput placeholder="md" aria-label="md" size="md" />
<UInput placeholder="lg" aria-label="lg" size="lg" />
<UInput placeholder="xl" aria-label="xl" size="xl" />
`, { height: '280px', layout: 'grid max-w-sm gap-3' });

export const WithIcon: Story = showcase({ UInput }, `
<UInput placeholder="Search a bottle" aria-label="Search a bottle" icon="i-lucide-search" />
<UInput placeholder="Searching" aria-label="Searching" icon="i-lucide-search" loading />
`, { height: '130px', layout: 'grid max-w-sm gap-3' });

export const States: Story = showcase({ UInput }, `
<UInput placeholder="Disabled" aria-label="Disabled" disabled />
<UInput placeholder="Highlighted" aria-label="Highlighted" highlight />
`, { height: '130px', layout: 'grid max-w-sm gap-3' });

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
