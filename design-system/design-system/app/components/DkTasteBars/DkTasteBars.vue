<template>
  <div
    v-if="loading || summary"
    :class="`dk-fam-${family}`"
    class="grid gap-3"
  >
    <p
      v-if="summary"
      class="text-sm font-medium text-highlighted"
    >
      {{ summary }}
    </p>
    <div
      v-if="loading"
      class="grid gap-4"
    >
      <USkeleton
        v-for="line in 3"
        :key="line"
        class="h-2"
      />
    </div>
    <ul
      v-else-if="rows.length"
      class="grid"
      :class="compact ? 'gap-2' : 'gap-4'"
    >
      <li
        v-for="row in rows"
        :key="row.start"
        class="grid gap-1.5"
      >
        <p
          aria-hidden="true"
          class="flex justify-between gap-3 text-xs text-muted"
        >
          <span>{{ row.start }}</span>
          <span class="tabular-nums">{{ row.end ?? row.value }}</span>
        </p>
        <div
          role="img"
          :aria-label="row.valueText"
          class="relative rounded-full bg-accented"
          :class="compact ? 'h-1.5' : 'h-2'"
        >
          <span
            v-if="row.community"
            class="absolute inset-y-0 rounded-full bg-inverted/25"
            :style="{ left: `${row.community.from}%`, width: `${row.community.to - row.community.from}%` }"
          />
          <span
            v-if="row.end === undefined"
            class="absolute inset-y-0 left-0 rounded-full bg-(--dk-icon-accent)"
            :style="{ width: `${row.value}%` }"
          />
          <span
            v-else
            class="absolute top-1/2 -translate-1/2 rounded-full border-2 border-(--ui-bg) bg-(--dk-icon-accent)"
            :class="compact ? 'size-3' : 'size-4'"
            :style="{ left: `${row.value}%` }"
          />
          <span
            v-if="row.mine !== undefined"
            class="absolute top-1/2 size-2.5 -translate-1/2 rotate-45 bg-secondary"
            :style="{ left: `${row.mine}%` }"
          />
        </div>
      </li>
    </ul>
    <p
      v-if="legend && rows.length && !loading && !compact"
      class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted"
    >
      <span class="flex items-center gap-1.5">
        <span class="size-3 rounded-full bg-(--dk-icon-accent)" />
        {{ legend.bottle }}
      </span>
      <span class="flex items-center gap-1.5">
        <span class="size-2.5 rotate-45 bg-secondary" />
        {{ legend.mine }}
      </span>
      <span class="flex items-center gap-1.5">
        <span class="h-2 w-4 rounded-full bg-inverted/25" />
        {{ legend.community }}
      </span>
    </p>
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { USkeleton } from '#components';
  import { useDensity } from '../../composables/useDensity.ts';
  import type { DkTasteBarsProps } from './types.ts';

  const { summary, rows, family, legend, loading } = defineProps<DkTasteBarsProps>();

  defineSlots<{
    /** Under the bars, such as the action to give a review when too few people did */
    default?: () => unknown;
  }>();

  const compact = useDensity() === 'compact';
</script>
