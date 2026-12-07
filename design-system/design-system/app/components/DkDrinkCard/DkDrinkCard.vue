<template>
  <DkListRow
    v-if="layout === 'list'"
    :to
    :loading
  >
    <template #leading>
      <DkTypeGlyph
        :family
        :type
        :size="compact ? 'sm' : 'md'"
      />
    </template>
    <template #title>
      {{ label }}
    </template>
    <template
      v-if="description"
      #meta
    >
      {{ description }}
    </template>
    <template #value>
      <span class="grid justify-items-end gap-1">
        <UBadge
          v-if="status"
          v-bind="badge"
        />
        <span class="text-muted"><slot name="trailing" /></span>
      </span>
    </template>
  </DkListRow>
  <USkeleton
    v-else-if="loading"
    class="h-52 rounded-lg"
  />
  <component
    :is="to ? ULink : 'div'"
    v-else
    v-bind="to ? { to, raw: true } : {}"
    class="grid content-start justify-items-start gap-2 rounded-lg border border-default p-3"
    :class="FOCUS"
  >
    <DkTypeGlyph
      :family
      :type
      size="lg"
    />
    <span class="font-medium text-highlighted">{{ label }}</span>
    <span
      v-if="description"
      class="text-sm text-muted"
    >{{ description }}</span>
    <UBadge
      v-if="status"
      v-bind="badge"
    />
    <span class="text-sm text-muted"><slot name="trailing" /></span>
  </component>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { DkListRow, DkTypeGlyph, UBadge, ULink, USkeleton } from '#components';
  import { useDensity } from '../../composables/useDensity.ts';
  import { drinkingWindowPhases } from '../../config/vocabulary.ts';
  import type { DkDrinkCardProps } from './types.ts';

  const { label, description, family, type, status, to, layout = 'list', loading } = defineProps<DkDrinkCardProps>();

  defineSlots<{
    /** On the right of a row or at the foot of a card: the quantity in the cellar, or the price */
    trailing?: () => unknown;
  }>();

  const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

  const compact = useDensity() === 'compact';
  const badge = computed(() => status && {
    ...drinkingWindowPhases[status.phase],
    label: status.label,
    variant: 'subtle' as const,
    size: 'sm' as const,
  });
</script>
