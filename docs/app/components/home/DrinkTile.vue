<template>
  <span
    :class="[
      'inline-flex shrink-0 items-center justify-center rounded-lg bg-elevated',
      small ? 'size-8' : 'size-9',
      colors[family],
    ]"
  >
    <UIcon
      :name="icon"
      :class="small ? 'size-4' : 'size-5'"
    />
  </span>
</template>

<script setup lang="ts">
  import { UIcon } from '#components';

  defineProps<{ icon: string; family: keyof typeof colors; small?: boolean }>();

  const colors = {
    'wine': 'text-(--drink-wine)',
    'whisky': 'text-(--drink-whisky)',
    'clear-spirits': 'text-(--drink-clear-spirits)',
    'beer': 'text-(--drink-beer)',
    'cocktail': 'text-(--drink-cocktail)',
  };
</script>
