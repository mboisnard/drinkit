<template>
  <div
    class="flex items-center gap-3 border-b border-default"
    :class="compact ? 'min-h-12 py-1.5' : 'min-h-17 py-2'"
  >
    <template v-if="loading">
      <USkeleton class="size-9 shrink-0 rounded-md" />
      <div class="grid flex-1 gap-1.5">
        <USkeleton class="h-4 w-2/3" />
        <USkeleton class="h-3 w-1/3" />
      </div>
    </template>
    <template v-else>
      <component
        :is="to ? ULink : 'div'"
        v-bind="to ? { to, raw: true } : {}"
        class="flex min-w-0 flex-1 items-center gap-3 rounded-md"
        :class="FOCUS"
      >
        <slot name="leading" />
        <span class="grid min-w-0 flex-1">
          <span class="truncate font-medium text-highlighted"><slot name="title" /></span>
          <span
            v-if="$slots.meta"
            class="truncate text-sm text-muted"
          ><slot name="meta" /></span>
        </span>
        <span
          v-if="$slots.value"
          class="shrink-0 text-right text-sm tabular-nums"
        ><slot name="value" /></span>
      </component>
      <slot name="action" />
    </template>
  </div>
</template>

<script setup lang="ts">
  import { ULink, USkeleton } from '#components';
  import { useDensity } from '../../composables/useDensity.ts';
  import type { DkListRowProps } from './types.ts';

  const { to, loading } = defineProps<DkListRowProps>();

  defineSlots<{
    /** Before the title: a DkTypeGlyph, an avatar, a checkbox or a rank */
    leading?: () => unknown;
    /** One line, cut when too long */
    title: () => unknown;
    /** A line under the title, such as the appellation and the quantity */
    meta?: () => unknown;
    /** On the right, a figure aligned on the others, or a status */
    value?: () => unknown;
    /** A secondary action out of the link, a named button of 44 px */
    action?: () => unknown;
  }>();

  const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

  const compact = useDensity() === 'compact';
</script>
