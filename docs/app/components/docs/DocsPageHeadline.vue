<template>
  <div
    v-if="folder?.icon"
    class="flex items-center gap-3"
  >
    <span :class="['inline-flex size-10 shrink-0 items-center justify-center rounded-lg', tile]">
      <UIcon
        :name="folder.icon"
        class="size-5"
      />
    </span>

    <span class="flex flex-col gap-0.5">
      <span class="font-mono text-xs uppercase tracking-wider text-muted">{{ label }}</span>
      <span :class="['text-sm font-semibold', ink]">{{ record ?? folder.title }}</span>
    </span>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { UIcon } from '#components';
  import { useAppConfig } from '#imports';
  import type { ContentNavigationItem } from '@nuxt/content';
  import { useSectionFolder } from '../../composables/useSectionFolder';

  const props = defineProps<{ path: string; record?: string }>();

  const appConfig = useAppConfig();

  const { navigation, trail, folder } = useSectionFolder(() => props.path);

  const tile = computed(() => appConfig.tiles[folder.value?.tile ?? ''] ?? '');
  const ink = computed(() => tile.value.split(' ').filter((c) => c.includes('text-')).join(' '));

  const label = computed(() => {
    if (props.record) return 'Decision record';
    if (folder.value?.step) return `Step ${twoDigits(folder.value.step)} of ${twoDigits(lastStep(navigation?.value ?? []))}`;
    return trail.value[0]?.title;
  });

  function lastStep(items: ContentNavigationItem[]): number {
    return Math.max(0, ...items.map((item) => Math.max(Number(item.step ?? 0), lastStep(item.children ?? []))));
  }

  function twoDigits(value: number) {
    return String(value).padStart(2, '0');
  }
</script>
