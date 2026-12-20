<template>
  <div class="flex h-full w-full flex-col justify-center gap-8 bg-default p-[60px] text-highlighted">
    <h1 class="m-0 text-[80px] leading-tight font-bold">
      {{ title }}
    </h1>
    <p
      v-if="description"
      class="m-0 text-[36px] leading-relaxed text-muted"
    >
      {{ description }}
    </p>
  </div>
</template>

<script setup lang="ts">
  // Rendered to a PNG by Takumi, outside the app: it receives its texts already translated
  defineProps<{ title: string; description?: string }>();
</script>
