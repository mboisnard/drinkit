<template>
  <div class="grid gap-2">
    <UBadge
      :color="drinkingWindowPhases[phase].color"
      :icon="drinkingWindowPhases[phase].icon"
      :label="phaseLabel"
      variant="subtle"
      class="justify-self-start"
    />
    <div
      role="img"
      :aria-label="label"
      class="flex h-4 items-center gap-px"
    >
      <span
        v-for="cell in years"
        :key="cell.year"
        class="flex-1"
        :class="[STATUS[cell.phase], cell.year === year ? 'h-4 rounded-xs' : 'h-2.5']"
      />
    </div>
    <p class="flex justify-between font-mono text-xs text-muted">
      <span>{{ start }}</span>
      <span>{{ end }}</span>
    </p>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { UBadge } from '#components';
  import { drinkingWindowPhaseOf, drinkingWindowPhases } from '../../config/vocabulary.ts';
  import type { DrinkingWindowPhase } from '../../config/vocabulary.ts';
  import type { DkDrinkingWindowProps } from './types.ts';

  const { window, year, since } = defineProps<DkDrinkingWindowProps>();

  const STATUS: Record<DrinkingWindowPhase, string> = {
    'keep': 'bg-(--dk-status-keep)',
    'drink': 'bg-(--dk-status-drink)',
    'peak': 'bg-(--dk-status-peak)',
    'drink-soon': 'bg-(--dk-status-drink-soon)',
    'past-window': 'bg-(--dk-status-past-window)',
  };

  // The timeline stretches to the year marked, even before or past the window
  const start = computed(() => Math.min(since ?? window.from - 1, year));
  const end = computed(() => Math.max(window.to, year));
  const phase = computed(() => drinkingWindowPhaseOf(window, year));
  const years = computed(() => Array.from({ length: end.value - start.value + 1 }, (_, index) => {
    const cellYear = start.value + index;

    return { year: cellYear, phase: drinkingWindowPhaseOf(window, cellYear) };
  }));
</script>
