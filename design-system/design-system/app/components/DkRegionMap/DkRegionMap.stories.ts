import type { DefineComponent } from 'vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, fn, spyOn, userEvent, waitFor, within } from 'storybook/test';
import { cellarCountries, cellarPlaces } from '../../stories/fixture.ts';
import DkRegionMap from './DkRegionMap.vue';
import type { DkRegionMapProps } from './types.ts';

// The type-aware lint reads no .vue file: its props type stands for the component
const regionMap = DkRegionMap as unknown as DefineComponent<DkRegionMapProps>;

const onSelect = fn();

const meta = {
  title: 'DrinkIt/Search and media/DkRegionMap',
  component: regionMap,
  parameters: {
    docs: {
      story: { height: '640px' },
      description: {
        component: `Where the bottles of a cellar come from: the countries tinted by their bottles, and a pin per
place, grouped where they crowd, its ring cut into the share of each family.

- **Framed** on the pins, or on the whole world when there is none. Choosing a group zooms on its places.
- **Drawn** in SVG with \`d3-geo\`, in the colors of the theme, from the countries of Natural Earth that the app
  serves itself through \`world-atlas\`, fetched once a map shows. No other origin is asked, so the Content Security
  Policy stays as it is.
- **Choosing** a pin of one place emits \`select\` with its id. Places that zooming cannot split open into a ring.
- **Unavailable**, when its countries do not load, it says so and the list stays.
- **The list** under the map says the same: each country and each pin with its count, for a screen reader.
- **Not for** an address or a route, which a mapping service gives.`,
      },
    },
  },
  args: {
    countries: cellarCountries,
    markers: cellarPlaces,
    label: 'Where the cellar comes from',
    labels: {
      recenter: 'Show every place',
      unavailable: 'The map could not load: the list below gives the same places.',
      count: (count: number) => (count === 1 ? '1 bottle' : `${String(count)} bottles`),
    },
    class: 'w-[36rem]',
  },
  render: (args) => ({
    components: { DkRegionMap: regionMap },
    setup: () => ({ args, onSelect }),
    template: '<DkRegionMap v-bind="args" @select="onSelect" />',
  }),
} satisfies Meta<typeof regionMap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = within(canvas.getByRole('list', { name: 'Where the cellar comes from' }));

    await expect(list.getAllByRole('listitem')).toHaveLength(cellarCountries.length + cellarPlaces.length);
    await expect(list.getByText('France').closest('li')).toHaveTextContent('56 bottles');
    await expect(list.getByText('Bas-Armagnac').closest('li')).toHaveTextContent('1 bottle');

    // The countries come once the map has fetched them, and the pins of Bordeaux crowd into one
    const map = within(await canvas.findByRole('group', { name: 'Where the cellar comes from' }, { timeout: 10_000 }));
    await userEvent.click(map.getByRole('button', { name: 'Meursault, 12 bottles' }));
    await expect(onSelect).toHaveBeenCalledWith('meursault');
    await userEvent.click(map.getByRole('button', { name: '14 bottles' }));

    await waitFor(async () => {
      await expect(map.getByRole('button', { name: 'Pauillac, 3 bottles' })).toBeVisible();
    });
    await userEvent.click(canvas.getByRole('button', { name: 'Show every place' }));
    await expect(map.getByRole('button', { name: '14 bottles' })).toBeVisible();
  },
};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** A new cellar: the whole world, plain, and the list is empty */
export const Empty: Story = {
  args: { countries: [], markers: [] },
};

export const EmptyInDark: Story = { ...Empty, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** Two cuvées of one place: the group opens into a ring of pins, since no zoom splits them */
export const OnePlace: Story = {
  tags: ['!autodocs'],
  args: {
    countries: [{ id: '250', label: 'France', count: 5 }],
    markers: [
      { id: 'pauillac-wine', label: 'Pauillac', family: 'wine', count: 3, longitude: -0.75, latitude: 45.2 },
      { id: 'pauillac-rose', label: 'Pauillac rosé', family: 'rose', count: 2, longitude: -0.75, latitude: 45.2 },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const map = within(await canvas.findByRole('group', { name: 'Where the cellar comes from' }, { timeout: 10_000 }));

    await userEvent.click(map.getByRole('button', { name: '5 bottles' }));

    await expect(map.getByRole('button', { name: 'Pauillac, 3 bottles' })).toBeVisible();
    await expect(map.getByRole('button', { name: 'Pauillac rosé, 2 bottles' })).toBeVisible();
  },
};

/** The countries did not load: the map says so, and the list gives the same places */
export const Unavailable: Story = {
  tags: ['!autodocs'],
  beforeEach: () => {
    const failing = spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 404 }));
    return () => {
      failing.mockRestore();
    };
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(await canvas.findByText('The map could not load: the list below gives the same places.')).toBeVisible();
    await expect(canvas.queryByRole('group', { name: 'Where the cellar comes from' })).not.toBeInTheDocument();
    await expect(canvas.getByRole('list', { name: 'Where the cellar comes from' })).toBeVisible();
  },
};
