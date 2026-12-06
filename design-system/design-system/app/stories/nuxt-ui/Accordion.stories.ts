import type { DefineComponent } from 'vue';
import type { AccordionProps } from '@nuxt/ui';
import UAccordion from '@nuxt/ui/components/Accordion.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';

const meta = {
  title: 'Nuxt UI/Display/Accordion',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: UAccordion as unknown as DefineComponent<AccordionProps>,
  parameters: {
    docs: {
      story: { height: '220px' },
      description: {
        component: `Sections the user opens one by one, such as the questions of a help page.

- **\`type="multiple"\`** when the user compares sections, \`single\`, the default, otherwise.
- **The title of each section** says what it holds, since the rest stays closed.
- **Not for** one block to show or hide, which a \`Collapsible\` does.

[Every prop of the Accordion of Nuxt UI](https://ui.nuxt.com/docs/components/accordion), with its examples.`,
      },
    },
  },
  args: {
    defaultValue: '0',
    class: 'w-96',
    items: [
      { label: 'How is the drinking window set?', content: 'From the vintage, the region and the notes of tastings.' },
      { label: 'Can a cellar be shared?', content: 'Yes, each member sees and moves its bottles.' },
      { label: 'Where are my data kept?', content: 'In the European Union.' },
    ],
  },
} satisfies Meta<DefineComponent<AccordionProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
