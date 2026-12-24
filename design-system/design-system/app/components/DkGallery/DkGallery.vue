<template>
  <div>
    <div
      v-if="!items.length"
      class="flex items-center gap-3"
    >
      <DkTypeGlyph
        :family
        :type
        size="lg"
      />
      <slot name="empty" />
    </div>
    <ul
      v-else
      :aria-label="label"
      :class="LAYOUTS[layout]"
    >
      <li
        v-for="(item, index) in shown"
        :key="index"
        :class="layout === 'strip' && 'w-28 shrink-0'"
      >
        <button
          type="button"
          class="block w-full overflow-hidden rounded-md"
          :class="FOCUS"
          @click="openAt(index)"
        >
          <img
            :src="item.src"
            :alt="item.alt"
            class="aspect-square size-full object-cover"
          >
        </button>
      </li>
    </ul>
    <UModal
      v-model:open="open"
      :title="label"
      :ui="{ close: 'top-2.5 end-2.5 size-(--dk-target-min) justify-center' }"
    >
      <template #body>
        <img
          v-if="current"
          :src="current.src"
          :alt="current.alt"
          class="w-full rounded-md"
        >
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { DkTypeGlyph, UModal } from '#components';
  import type { DkGalleryProps } from './types.ts';

  const { items, layout = 'grid' } = defineProps<DkGalleryProps>();

  defineSlots<{
    /** Beside the glyph of a gallery without photo, such as No photo yet */
    empty?: () => unknown;
  }>();

  const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
  const LAYOUTS = { grid: 'grid grid-cols-3 gap-1', strip: 'flex gap-2 overflow-x-auto', single: 'grid' };

  const open = ref(false);
  const opened = ref(0);
  const shown = computed(() => (layout === 'single' ? items.slice(0, 1) : items));
  const current = computed(() => items[opened.value]);

  function openAt(index: number): void {
    opened.value = index;
    open.value = true;
  }
</script>
