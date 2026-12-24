import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, fn, spyOn, userEvent, waitFor, within } from 'storybook/test';
import { cellarCountries, cellarPlaces } from '../../stories/fixture.ts';
import DkRegionMap from './DkRegionMap.vue';

const onSelect = fn();

const meta = {
  title: 'DrinkIt/Search and media/DkRegionMap',
  tags: ['beta'],
  component: DkRegionMap,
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
      list: 'Countries and places of the cellar',
      count: (count: number) => (count === 1 ? '1 bottle' : `${String(count)} bottles`),
    },
    class: 'w-[36rem]',
  },
  render: (args) => ({
    components: { DkRegionMap },
    setup: () => ({ args, onSelect }),
    template: '<DkRegionMap v-bind="args" @select="onSelect" />',
  }),
} satisfies Meta<typeof DkRegionMap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = within(canvas.getByRole('list', { name: 'Countries and places of the cellar' }));

    await expect(list.getAllByRole('listitem')).toHaveLength(cellarCountries.length + cellarPlaces.length);
    await expect(list.getByText('France').closest('li')).toHaveTextContent('56 bottles');
    await expect(list.getByText('Bas-Armagnac').closest('li')).toHaveTextContent('1 bottle');

    // The countries come once the map has fetched them, and the pins of Bordeaux crowd into one
    const map = within(await canvas.findByRole('group', { name: 'Where the cellar comes from' }, { timeout: 10_000 }));
    const meursault = map.getByRole('button', { name: 'Meursault, 12 bottles' });
    // Drawn small, touched at the size of a finger, at any width of the map
    await waitFor(async () => {
      await expect(Math.round(meursault.getBoundingClientRect().width)).toBeGreaterThanOrEqual(44);
    });
    await userEvent.click(meursault);
    await expect(onSelect).toHaveBeenCalledWith('meursault');
    // Two groups hold 15 bottles: the pins follow the order of the places, so the first one is that of Pauillac
    const [bordeaux = canvasElement] = map.getAllByRole('button', { name: '15 bottles' });
    await userEvent.click(bordeaux);

    await waitFor(async () => {
      await expect(map.getByRole('button', { name: 'Pauillac, 3 bottles' })).toBeVisible();
    });
    await userEvent.click(canvas.getByRole('button', { name: 'Show every place' }));
    await waitFor(async () => {
      await expect(map.queryByRole('button', { name: 'Pauillac, 3 bottles' })).toBeNull();
    });
  },
};

/** A new cellar: the whole world, plain, and the list is empty */
export const Empty: Story = {
  args: { countries: [], markers: [] },
};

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
    await expect(canvas.getByRole('list', { name: 'Countries and places of the cellar' })).toBeVisible();
  },
};
