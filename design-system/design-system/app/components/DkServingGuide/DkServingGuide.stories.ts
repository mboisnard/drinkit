import type { DefineComponent } from 'vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';
import { jacquesson746Serving, pontetCanetServing, jacquesson746, pontetCanet } from '../../stories/fixture.ts';
import DkServingGuide from './DkServingGuide.vue';
import type { DkServingGuideProps } from './types.ts';

// The type-aware lint reads no .vue file: its props type stands for the component
const servingGuide = DkServingGuide as unknown as DefineComponent<DkServingGuideProps>;

const meta = {
  title: 'DrinkIt/Time and value/DkServingGuide',
  component: servingGuide,
  parameters: {
    docs: {
      story: { height: '220px' },
      description: {
        component: `How to serve a bottle, each advice written before it is drawn: its temperature as a range on the
scale of serving temperatures, its glass and the air it needs.

- **\`temperatureText\`** says the range in words: the gauge is an image named by \`label\` and it.
- **Without \`temperature\`**, the bottle has no advice: no range is drawn, and \`temperatureText\` says so.
- **Not for** a setting of a cellar, which the user types in.`,
      },
    },
  },
  args: {
    family: pontetCanet.family,
    temperature: pontetCanetServing.temperature,
    label: 'Serving temperature',
    temperatureText: '16 to 18 °C',
    glass: pontetCanetServing.glass,
    glassLabel: 'Bordeaux glass',
    decantLabel: 'Decant for 1 hour',
    class: 'w-80',
  },
} satisfies Meta<typeof servingGuide>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('img', { name: 'Serving temperature 16 to 18 °C' })).toBeVisible();
  },
};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** A champagne: a colder range, its own glass, no decanter */
export const WithoutDecanting: Story = {
  args: {
    family: jacquesson746.family,
    temperature: jacquesson746Serving.temperature,
    temperatureText: '8 to 10 °C',
    glass: jacquesson746Serving.glass,
    glassLabel: 'Tulip glass',
    decantLabel: undefined,
  },
};

export const WithoutDecantingInDark: Story = {
  ...WithoutDecanting,
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
};

/** A bottle no source advises on: no range is drawn rather than an invented one */
export const NoAdvice: Story = {
  args: {
    temperature: undefined,
    temperatureText: 'No serving advice for this bottle',
    glass: undefined,
    glassLabel: undefined,
    decantLabel: undefined,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByText('No serving advice for this bottle')).toBeVisible();
    await expect(canvas.queryByRole('img')).toBeNull();
  },
};

export const NoAdviceInDark: Story = { ...NoAdvice, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
