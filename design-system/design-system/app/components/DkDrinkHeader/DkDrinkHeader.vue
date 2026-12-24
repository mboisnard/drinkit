<template>
  <header
    v-if="collapsed"
    :class="`dk-fam-${family}`"
    class="flex items-center gap-3 border-b border-default bg-default/75 p-2 backdrop-blur"
  >
    <UButton
      icon="i-lucide-arrow-left"
      :aria-label="backLabel"
      color="neutral"
      variant="ghost"
      :class="TARGET"
      @click="emit('back')"
    />
    <DkTypeGlyph
      :family
      :type
      size="sm"
    />
    <h1 class="min-w-0 flex-1 truncate font-semibold text-highlighted">
      {{ label }}
    </h1>
    <slot name="actions" />
  </header>
  <header
    v-else
    :class="`dk-fam-${family}`"
    class="grid gap-4 rounded-xl bg-(--dk-icon-accent)/10 p-4"
  >
    <div class="flex items-center justify-between gap-2">
      <UButton
        icon="i-lucide-arrow-left"
        :aria-label="backLabel"
        color="neutral"
        variant="soft"
        class="rounded-full"
        :class="TARGET"
        @click="emit('back')"
      />
      <div class="flex gap-2">
        <slot name="actions" />
      </div>
    </div>
    <div class="flex items-end gap-4">
      <DkTypeGlyph
        :family
        :type
        size="lg"
      />
      <div
        v-if="loading"
        class="grid flex-1 gap-2"
      >
        <USkeleton class="h-3 w-24" />
        <USkeleton class="h-7 w-48" />
        <USkeleton class="h-4 w-36" />
      </div>
      <div
        v-else
        class="grid min-w-0 gap-1"
      >
        <p
          v-if="$slots.kicker"
          class="font-mono text-xs tracking-wide text-toned uppercase"
        >
          <slot name="kicker" />
        </p>
        <h1 class="text-2xl font-semibold text-highlighted">
          {{ label }}
        </h1>
        <p
          v-if="producer"
          class="text-toned"
        >
          {{ producer }}
        </p>
      </div>
    </div>
    <div
      v-if="$slots.badges && !loading"
      class="flex flex-wrap gap-2"
    >
      <slot name="badges" />
    </div>
  </header>
</template>

<script setup lang="ts">
  import { DkTypeGlyph, UButton, USkeleton } from '#components';
  import type { DkDrinkHeaderProps } from './types.ts';

  defineProps<DkDrinkHeaderProps>();

  const emit = defineEmits<{
    /** The back button was touched */
    back: [];
  }>();

  defineSlots<{
    /** Above the name, its appellation or region, such as Pauillac · Grand cru classé */
    kicker?: () => unknown;
    /** Under the producer, the badges of the drink: its type, strength, format, quantity and status */
    badges?: () => unknown;
    /** Beside the back button, such as share and a menu */
    actions?: () => unknown;
  }>();

  const TARGET = 'size-(--dk-target-min) justify-center';
</script>
