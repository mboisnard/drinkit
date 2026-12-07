<template>
  <div :class="[family && `dk-fam-${family}`, size === 'sm' && 'flex items-center gap-2']">
    <p
      class="flex justify-between gap-3 text-sm"
      :class="size === 'sm' && 'order-last'"
    >
      <span
        :id="labelId"
        class="font-medium"
        :class="size === 'sm' && 'sr-only'"
      >{{ label }}</span>
      <span
        :id="valueId"
        :class="size === 'md' && 'text-muted'"
      >{{ valueText }}</span>
    </p>
    <div
      role="img"
      :aria-labelledby="`${labelId} ${valueId}`"
      class="flex gap-0.5"
      :class="size === 'sm' ? 'w-16' : 'mt-1.5'"
    >
      <span
        v-for="segment in segmentsOf(kind)"
        :key="segment"
        class="h-1.5 flex-1 rounded-full"
        :class="segment - 1 <= current ? fill : 'bg-accented'"
      />
    </div>
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { computed, useId } from 'vue';
  import { segmentOf, segmentsOf } from '../../config/scales.ts';
  import type { DkScaleProps } from './types.ts';

  const { kind, value, family, size = 'md' } = defineProps<DkScaleProps>();

  defineSlots<{
    /** A line under the gauge, such as the source of the value, or that its thresholds are not confirmed */
    default?: () => unknown;
  }>();

  const labelId = useId();
  const valueId = useId();
  // No segment is filled without a value
  const current = computed(() => (value === undefined ? -1 : segmentOf(kind, value)));
  const fill = computed(() => (family ? 'bg-(--dk-icon-accent)' : 'bg-primary'));
</script>
