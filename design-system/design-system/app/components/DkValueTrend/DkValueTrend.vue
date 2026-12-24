<template>
  <div :class="size === 'sm' ? 'inline-flex items-center gap-2' : 'grid gap-2'">
    <p
      class="flex items-center justify-between gap-3 text-sm"
      :class="size === 'sm' && 'order-last'"
    >
      <span :class="size === 'sm' ? 'sr-only' : 'font-medium'">{{ summary }}</span>
      <span
        v-if="deltaText"
        class="inline-flex items-center gap-1 font-mono text-xs"
        :class="trendStyles[trend].class"
      >
        <UIcon
          :name="trendStyles[trend].icon"
          class="size-4"
          aria-hidden="true"
        />
        {{ deltaText }}
      </span>
    </p>
    <svg
      v-if="series.length >= TREND_MIN_POINTS"
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      aria-hidden="true"
      class="overflow-visible"
      :class="size === 'sm' ? 'h-6 w-18' : 'h-24 w-full'"
    >
      <line
        v-if="line.paidY !== undefined"
        x1="0"
        x2="100"
        :y1="line.paidY"
        :y2="line.paidY"
        class="text-dimmed"
        stroke="currentColor"
        stroke-dasharray="3 3"
        vector-effect="non-scaling-stroke"
      />
      <polyline
        :points="line.points"
        fill="none"
        class="text-primary"
        stroke="currentColor"
        stroke-width="2"
        stroke-linejoin="round"
        vector-effect="non-scaling-stroke"
      />
    </svg>
    <p
      v-if="basis"
      :class="size === 'sm' ? 'sr-only' : 'text-xs text-muted'"
    >
      {{ basis }}
    </p>
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { UIcon } from '#components';
  import { TREND_MIN_POINTS, trendLineOf, trendOf, trendStyles } from '../../config/gauges.ts';
  import type { DkValueTrendProps } from './types.ts';

  const { series, paid, basis, size = 'md' } = defineProps<DkValueTrendProps>();

  defineSlots<{
    /** The source of the quote and its date, under the line */
    default?: () => unknown;
  }>();

  const trend = computed(() => trendOf(series));
  const line = computed(() => trendLineOf(series, paid));
</script>
