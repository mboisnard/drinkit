import { computed, ref } from 'vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { bottles } from '../../stories/fixture.ts';
import DkFilters from './DkFilters.vue';

const FAMILY_WORDS: Partial<Record<string, string>> = {
  'wine': 'Wine', 'rose': 'Rosé', 'sparkling': 'Sparkling', 'whisky': 'Whisky', 'rum': 'Rum',
  'cognac-armagnac': 'Cognac and armagnac', 'clear-spirits': 'Clear spirits', 'beer': 'Beer',
};

// Each value of a facet with how many references of the fixture it keeps
function facetOf(id: 'family' | 'region', label: string, wordOf: (value: string) => string) {
  const values = [...new Set(bottles.map((bottle) => bottle[id]))];

  return {
    id,
    label,
    options: values.map((value) => ({
      value,
      label: wordOf(value),
      count: bottles.filter((bottle) => bottle[id] === value).length,
    })),
  };
}

const FACETS = [
  facetOf('family', 'Family', (family) => FAMILY_WORDS[family] ?? family),
  facetOf('region', 'Region', (region) => region),
];

const meta = {
  title: 'DrinkIt/Search and media/DkFilters',
  tags: ['beta'],
  component: DkFilters,
  parameters: {
    docs: {
      story: { height: '520px' },
      description: {
        component: `The filters of a long list, such as the cellar: the same facets in a sheet on a phone and in a panel
on a desktop, with a badge for each value kept.

- **\`layout="sheet"\`** keeps the selection in the sheet until \`apply\`, whose button says what it keeps, such as
  « See 9 bottles », announced as it changes.
- **\`layout="panel"\`** applies each change at once, its sections folded.
- **A slot \`facet-<id>\`** replaces the checkboxes of a facet, such as a price range or the aromas.
- **Not for** a single filter, which is a \`Select\`, nor a sort alone, which is a \`DropdownMenu\`.`,
      },
    },
  },
  args: { facets: FACETS, label: 'Filters', applyLabel: '', resetLabel: 'Clear all', class: 'max-w-xs' },
  render: (args) => ({
    components: { DkFilters },
    setup: () => {
      const selection = ref<Record<string, string[]>>(args.layout === 'panel' ? { family: ['wine'] } : {});
      const kept = computed(() => bottles.filter((bottle) => FACETS
        .every(({ id }) => !selection.value[id]?.length || selection.value[id].includes(bottle[id]))).length);

      return { args, selection, applyLabel: computed(() => `See ${String(kept.value)} bottles`) };
    },
    template: '<DkFilters v-bind="args" v-model="selection" :apply-label />',
  }),
} satisfies Meta<typeof DkFilters>;

export default meta;
type Story = StoryObj<typeof meta>;

/** On a phone: the facets in a sheet, the count of what the selection keeps on its button */
export const Sheet: Story = {
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);

    await expect(Math.round(within(canvasElement).getByRole('button', { name: 'Filters' }).getBoundingClientRect().height))
      .toBeGreaterThanOrEqual(44);
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Filters' }));
    await waitFor(async () => {
      await expect(body.getByRole('button', { name: 'Family' })).toBeVisible();
    });

    await userEvent.click(body.getByRole('button', { name: 'Family' }));

    // The whole row of an option checks it, its count included
    const option = body.getByRole('checkbox', { name: /Whisky/ });
    const row = option.parentElement?.parentElement ?? option;
    await waitFor(async () => {
      row.scrollIntoView({ block: 'center' });
      const { x, y, width, height } = row.getBoundingClientRect();
      await expect(Math.round(height)).toBeGreaterThanOrEqual(44);
      await expect(canvasElement.ownerDocument.elementFromPoint(x + width - 2, y + height - 2)?.closest('label')).not.toBeNull();
    });
    await userEvent.click(option);
    await expect(body.getByRole('button', { name: 'See 1 bottles' })).toBeVisible();
  },
};

/** On a desktop: a column beside the list, each change applied at once */
export const Panel: Story = {
  args: { layout: 'panel' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByText('Wine')).toBeVisible();
    await expect(Math.round(canvas.getByRole('button', { name: 'Clear all' }).getBoundingClientRect().height))
      .toBeGreaterThanOrEqual(44);

    await userEvent.click(canvas.getByRole('button', { name: 'Clear all' }));
    await expect(canvas.queryByText('Wine')).toBeNull();

    // What the selection keeps, announced as it changes
    await expect(canvas.getByRole('status')).toHaveTextContent(`See ${String(bottles.length)} bottles`);
  },
};

export const Loading: Story = {
  args: { layout: 'panel', loading: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('button', { name: 'Family' })).toBeNull();
  },
};

/** On the screen of a phone, 390 pixels wide */
export const OnAPhone: Story = { ...Sheet, globals: { viewport: { value: 'mobile', isRotated: false } } };
