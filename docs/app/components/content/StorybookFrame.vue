<template>
  <iframe
    ref="frame"
    :src="source"
    :title="id"
    :style="{ height: `${height}px` }"
    class="w-full rounded-md border border-default"
    @load="follow"
  />
</template>

<script setup lang="ts">
  const { id } = defineProps<{ id: string }>();

  const frame = useTemplateRef<HTMLIFrameElement>('frame');
  const height = ref(640);
  const source = computed(() => `${useRuntimeConfig().app.baseURL}storybook/iframe.html?id=${id}&viewMode=docs`);

  // Same origin: the frame takes the height of its docs page and hides its scrollbar, so only the site scrolls
  function follow() {
    const root = frame.value?.contentDocument?.documentElement;
    if (root) {
      root.style.overflowY = 'hidden';
      new ResizeObserver(() => {
        height.value = root.scrollHeight;
      }).observe(root);
    }
  }

  // On a page rendered by the server, the frame can load before the page hydrates and listens to it
  onMounted(() => {
    if (frame.value?.contentDocument?.readyState === 'complete' && frame.value.contentWindow?.location.href !== 'about:blank') {
      follow();
    }
  });
</script>
