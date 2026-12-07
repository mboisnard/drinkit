<template>
  <span
    :class="[`dk-fam-${family}`, SIZES[size]]"
    class="inline-flex shrink-0 bg-(--dk-icon-accent)/15 text-highlighted"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="!label"
  >
    <UIcon
      :name="`i-drinkit-${type ?? family}`"
      class="size-full"
    />
  </span>
</template>

<script setup lang="ts">
  import { UIcon } from '#components';
  import type { DkTypeGlyphProps } from './types.ts';

  const { family, type, size = 'md', label } = defineProps<DkTypeGlyphProps>();

  const SIZES = { sm: 'size-9 rounded-md p-1.5', md: 'size-13 rounded-lg p-2.5', lg: 'size-16 rounded-xl p-3' };
</script>
