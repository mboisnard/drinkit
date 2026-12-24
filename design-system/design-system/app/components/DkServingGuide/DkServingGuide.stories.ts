import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';
import { jacquesson746Serving, pontetCanetServing, jacquesson746, pontetCanet } from '../../stories/fixture.ts';
import DkServingGuide from './DkServingGuide.vue';

const meta = {
  title: 'DrinkIt/Time and value/DkServingGuide',
  tags: ['beta'],
  component: DkServingGuide,
  parameters: {
    docs: {
      story: { height: '220px' },
      description: {
        component: `How to serve a bottle, each advice written before it is drawn: its temperature as a range on the
scale of serving temperatures, its glass and the air it needs.

- **\`family\`** sets the bounds of the scale, 4 to 20 °C, wider for a drink served warm or from the freezer; a range
  outside them stretches the scale, it is never clamped.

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
} satisfies Meta<typeof DkServingGuide>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('img', { name: 'Serving temperature 16 to 18 °C' })).toBeVisible();
  },
};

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

/** A sake served warm, atsukan: the scale of its family reaches 55 °C */
export const WarmSake: Story = {
  args: {
    family: 'asian',
    temperature: { min: 45, max: 50 },
    temperatureText: '45 to 50 °C',
    glass: 'sake',
    glassLabel: 'Ochoko cup',
    decantLabel: undefined,
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('55 °C')).toBeVisible();
  },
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
