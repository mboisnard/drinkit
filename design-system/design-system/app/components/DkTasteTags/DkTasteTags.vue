<template>
  <div
    v-if="loading"
    class="flex gap-2"
  >
    <USkeleton
      v-for="chip in 3"
      :key="chip"
      class="h-6 w-20 rounded-md"
    />
  </div>
  <slot
    v-else-if="!items.length"
    name="empty"
  />
  <div
    v-else-if="mode === 'picker'"
    role="group"
    :aria-label="label"
    class="flex flex-wrap gap-2"
  >
    <UButton
      v-for="tag in items"
      :key="tag.value"
      :label="tag.label"
      :icon="iconOf(tag)"
      :trailing-icon="selected.includes(tag.value) ? 'i-lucide-check' : undefined"
      :aria-pressed="selected.includes(tag.value)"
      :variant="selected.includes(tag.value) ? 'soft' : 'outline'"
      :color="selected.includes(tag.value) ? 'primary' : 'neutral'"
      class="min-h-(--dk-target-min)"
      @click="toggle(tag.value)"
    />
  </div>
  <ul
    v-else
    :aria-label="label"
    class="flex flex-wrap items-center gap-2"
  >
    <li
      v-for="tag in items.slice(0, max)"
      :key="tag.value"
    >
      <UBadge v-bind="badgeOf(tag)" />
    </li>
    <li v-if="items.length > max">
      <UDrawer :title="label">
        <UButton
          :label="moreLabel"
          variant="link"
          color="neutral"
          class="min-h-(--dk-target-min)"
        />
        <template #body>
          <ul class="flex flex-wrap gap-2">
            <li
              v-for="tag in items"
              :key="tag.value"
            >
              <UBadge v-bind="badgeOf(tag)" />
            </li>
          </ul>
        </template>
      </UDrawer>
    </li>
  </ul>
</template>

<script setup lang="ts">
  import { UBadge, UButton, UDrawer, USkeleton } from '#components';
  import type { DkTasteTagsProps, TasteTag } from './types.ts';

  const { kind, mode = 'display', max = 5 } = defineProps<DkTasteTagsProps>();

  const selected = defineModel<string[]>({ default: () => [] });

  defineSlots<{
    /** Shown without a tag, such as No aroma noted yet */
    empty?: () => unknown;
  }>();

  function iconOf(tag: TasteTag): string | undefined {
    return tag.group && `i-drinkit-${kind}-${tag.group}`;
  }

  function badgeOf(tag: TasteTag) {
    return {
      label: tag.label,
      icon: iconOf(tag),
      trailingIcon: tag.mine ? 'i-lucide-check' : undefined,
      color: tag.mine ? 'primary' : 'neutral',
      variant: tag.mine ? 'soft' : 'outline',
    } as const;
  }

  function toggle(value: string): void {
    selected.value = selected.value.includes(value)
      ? selected.value.filter((chosen) => chosen !== value)
      : [...selected.value, value];
  }
</script>
