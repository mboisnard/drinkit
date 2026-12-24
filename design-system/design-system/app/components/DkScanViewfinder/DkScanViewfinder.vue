<template>
  <div class="dark grid gap-4 rounded-xl bg-default p-4 text-default">
    <div class="relative grid aspect-3/4 place-items-center overflow-hidden rounded-lg bg-elevated">
      <div class="absolute inset-0">
        <slot />
      </div>
      <div
        class="relative rounded-xl border-2"
        :class="[FRAMES[mode], detected ? 'border-primary' : 'border-accented']"
      />
    </div>
    <p
      aria-live="polite"
      class="min-h-5 text-center text-sm text-muted"
    >
      <slot name="hint" />
    </p>
    <UTabs
      v-model="mode"
      :items
      :content="false"
      :ui="{ trigger: 'min-h-(--dk-target-min)' }"
    />
    <div class="flex items-center justify-between gap-2">
      <USwitch
        v-if="torchLabel"
        v-model="torch"
        :label="torchLabel"
        :ui="{ root: 'min-h-(--dk-target-min) items-center', label: 'after:absolute after:inset-0' }"
      />
      <UButton
        :aria-label="captureLabel"
        icon="i-lucide-camera"
        size="xl"
        class="mx-auto size-15 justify-center rounded-full"
        @click="emit('capture')"
      />
      <UButton
        :label="withoutCameraLabel"
        color="neutral"
        variant="link"
        class="min-h-(--dk-target-min)"
        @click="emit('withoutCamera')"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { UButton, USwitch, UTabs } from '#components';
  import { scanModes } from '../../config/scan.ts';
  import type { ScanMode } from '../../config/scan.ts';
  import type { DkScanViewfinderProps } from './types.ts';

  const { modeLabels } = defineProps<DkScanViewfinderProps>();

  const emit = defineEmits<{
    /** The round button was touched: the app takes the photo */
    capture: [];
    /** The user adds the bottle by hand, such as when the camera is refused */
    withoutCamera: [];
  }>();
  /** What the scan reads, whose frame changes shape */
  const mode = defineModel<ScanMode>('mode', { default: 'label' });
  /** Whether the torch is on */
  const torch = defineModel<boolean>('torch', { default: false });

  defineSlots<{
    /** The live picture of the camera, which the app draws */
    default?: () => unknown;
    /** A tip or the state of the reading, announced as it changes, such as Label detected */
    hint?: () => unknown;
  }>();

  const FRAMES: Record<ScanMode, string> = { label: 'h-3/5 w-1/2', menu: 'h-4/5 w-3/4', barcode: 'h-1/4 w-4/5' };

  const items = computed(() => Object.entries(scanModes)
    .map(([value, { icon }]) => ({ value, icon, label: modeLabels[value as ScanMode] })));
</script>
