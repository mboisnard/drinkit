<template>
  <div
    v-if="loading"
    class="grid gap-3"
  >
    <USkeleton
      v-for="line in 3"
      :key="line"
      class="h-8"
    />
  </div>
  <slot
    v-else-if="!steps.length"
    name="empty"
  />
  <ol
    v-else-if="mode === 'list'"
    :aria-label="label"
    class="grid gap-3"
  >
    <li
      v-for="(item, index) in steps"
      :key="index"
      class="flex items-baseline gap-3"
    >
      <span class="grid size-7 shrink-0 place-items-center rounded-full bg-elevated font-mono text-sm">
        {{ index + 1 }}
      </span>
      <span class="flex-1">{{ item.text }}</span>
      <span
        v-if="item.duration"
        class="font-mono text-sm text-muted"
      >{{ item.duration }}</span>
    </li>
  </ol>
  <section
    v-else
    :aria-label="label"
    class="grid gap-4"
  >
    <p
      aria-live="polite"
      class="text-sm text-muted"
    >
      <slot
        name="progress"
        :step
        :total="steps.length"
      />
    </p>
    <p
      class="font-mono text-5xl text-primary"
      aria-hidden="true"
    >
      {{ step + 1 }}
    </p>
    <p class="text-lg">
      {{ current?.text }}
    </p>
    <p
      v-if="current?.duration"
      class="font-mono text-sm text-muted"
    >
      {{ current.duration }}
    </p>
    <div class="flex justify-between gap-3">
      <UButton
        :label="previousLabel"
        :disabled="step === 0"
        color="neutral"
        variant="outline"
        class="min-h-(--dk-target-min)"
        @click="step--"
      />
      <UButton
        v-if="step < steps.length - 1"
        :label="nextLabel"
        class="min-h-(--dk-target-min)"
        @click="step++"
      />
      <UButton
        v-else
        :label="doneLabel"
        class="min-h-(--dk-target-min)"
        @click="emit('done')"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { UButton, USkeleton } from '#components';
  import type { DkRecipeStepsProps } from './types.ts';

  const { steps, mode = 'list' } = defineProps<DkRecipeStepsProps>();

  const emit = defineEmits<{ done: [] }>();

  const step = defineModel<number>('step', { default: 0 });

  defineSlots<{
    /** Shown without a step, such as Method not given */
    empty?: () => unknown;
    /** In guided mode, where the user stands, such as Step 3 of 4, from the step shown, counted from 0 */
    progress?: (props: { step: number; total: number }) => unknown;
  }>();

  const current = computed(() => steps[step.value]);
</script>
