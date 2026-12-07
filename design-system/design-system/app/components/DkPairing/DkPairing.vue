<template>
  <div
    v-if="loading"
    class="grid gap-2"
  >
    <USkeleton
      v-for="row in 3"
      :key="row"
      class="h-14"
    />
  </div>
  <slot
    v-else-if="!items.length"
    name="empty"
  />
  <ul
    v-else
    :aria-label="label"
    class="grid gap-1"
  >
    <li
      v-for="item in items"
      :key="item.id"
    >
      <ULink
        :to="item.to"
        class="flex min-h-(--dk-target-min) items-center gap-3 rounded-md p-2 hover:bg-elevated"
      >
        <DkTypeGlyph
          v-if="item.family"
          :family="item.family"
          :type="item.type"
          size="sm"
        />
        <span
          v-else-if="item.food"
          class="grid size-9 shrink-0 place-items-center rounded-md bg-elevated"
        >
          <UIcon
            :name="`i-drinkit-food-${item.food}`"
            class="size-6"
          />
        </span>
        <span class="grid flex-1">
          <span class="font-medium text-highlighted">{{ item.label }}</span>
          <span
            v-if="item.description"
            class="text-sm text-muted"
          >{{ item.description }}</span>
        </span>
        <span class="grid justify-items-end gap-1 text-sm">
          {{ item.strengthLabel }}
          <span
            class="flex gap-0.5"
            aria-hidden="true"
          >
            <span
              v-for="segment in 3"
              :key="segment"
              class="h-1.5 w-3 rounded-full"
              :class="segment <= pairingStrengths[item.strength] ? 'bg-primary' : 'bg-accented'"
            />
          </span>
        </span>
      </ULink>
    </li>
  </ul>
</template>

<script setup lang="ts">
  import { DkTypeGlyph, UIcon, ULink, USkeleton } from '#components';
  import { pairingStrengths } from '../../config/taste.ts';
  import type { DkPairingProps } from './types.ts';

  defineProps<DkPairingProps>();

  defineSlots<{
    /** Shown without a pairing, such as No pairing known */
    empty?: () => unknown;
  }>();
</script>
