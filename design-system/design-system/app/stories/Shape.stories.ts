import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';
import { tokensMatching } from './tokens.ts';

const RADII = tokensMatching(/^radius\./).sort((first, second) => parseFloat(first.light?.value ?? '') - parseFloat(second.light?.value ?? ''));
const SHADOWS = tokensMatching(/^dk\.shadow\./);

const meta = {
  title: 'Foundations/Radius and elevation',
  parameters: {
    docs: {
      description: {
        component: `The corners and the shadows of \`@drinkit/design-tokens\`. A component reads them through the classes
\`rounded-*\` and \`shadow-e1\` to \`shadow-e3\`, or the variables beside each: Nuxt UI derives the radius of its
components from \`ui.radius\`. A shadow lifts only what floats or overlaps the page.`,
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function samples(tokens: typeof RADII, property: 'borderRadius' | 'boxShadow'): Story {
  return {
    parameters: { docs: { story: { height: '160px' } } },
    render: () => ({
      setup: () => ({ tokens, property }),
      template: `<ul class="flex flex-wrap gap-6">
        <li v-for="token in tokens" :key="token.name" class="grid justify-items-center gap-2 text-sm">
          <span aria-hidden="true" class="size-20 border border-default bg-elevated" :style="{ [property]: 'var(' + token.cssVariable + ')' }" />
          <code>{{ token.name }}</code>
        </li>
      </ul>`,
    }),
    play: async ({ canvasElement }) => {
      await expect(within(canvasElement).getAllByRole('listitem')).toHaveLength(tokens.length);
    },
  };
}

export const Radius: Story = samples(RADII, 'borderRadius');

export const Elevation: Story = samples(SHADOWS, 'boxShadow');
