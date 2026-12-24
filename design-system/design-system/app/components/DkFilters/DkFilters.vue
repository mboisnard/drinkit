<template>
  <div class="grid gap-3">
    <define-facets>
      <USkeleton
        v-if="loading"
        class="h-40"
      />
      <UAccordion
        v-else
        :items
        type="multiple"
      >
        <template #body="{ item }">
          <slot :name="`facet-${item.value}`">
            <UCheckboxGroup
              :model-value="model[item.value] ?? []"
              :items="item.options"
              :ui="{ item: 'min-h-(--dk-target-min) items-center', label: 'after:absolute after:inset-0' }"
              @update:model-value="model = { ...model, [item.value]: $event }"
            />
          </slot>
        </template>
      </UAccordion>
    </define-facets>
    <span
      role="status"
      class="sr-only"
    >{{ applyLabel }}</span>
    <div
      v-if="layout === 'sheet' || chips.length"
      class="flex flex-wrap items-center gap-2"
    >
      <UDrawer
        v-if="layout === 'sheet'"
        v-model:open="open"
        :title="label"
      >
        <UButton
          :label
          icon="i-lucide-sliders-horizontal"
          color="neutral"
          variant="outline"
          class="min-h-(--dk-target-min)"
        />
        <template #body>
          <reuse-facets />
        </template>
        <template #footer>
          <UButton
            :label="applyLabel"
            block
            class="min-h-(--dk-target-min)"
            @click="apply"
          />
          <UButton
            :label="resetLabel"
            color="neutral"
            variant="ghost"
            block
            class="min-h-(--dk-target-min)"
            @click="model = {}"
          />
        </template>
      </UDrawer>
      <UBadge
        v-for="chip in chips"
        :key="chip"
        :label="chip"
        variant="subtle"
      />
    </div>
    <section
      v-if="layout === 'panel'"
      class="grid gap-2"
    >
      <div class="flex items-center justify-between gap-2">
        <h2 class="font-semibold text-highlighted">
          {{ label }}
        </h2>
        <UButton
          :label="resetLabel"
          color="neutral"
          variant="link"
          class="min-h-(--dk-target-min)"
          @click="model = {}"
        />
      </div>
      <reuse-facets />
    </section>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { UAccordion, UBadge, UButton, UCheckboxGroup, UDrawer, USkeleton } from '#components';
  import { createReusableTemplate } from '@vueuse/core';
  import type { DkFiltersProps } from './types.ts';

  const { facets, layout = 'sheet' } = defineProps<DkFiltersProps>();

  const emit = defineEmits<{
    /** The sheet closes on the selection: the app applies it */
    apply: [];
  }>();

  /** The values chosen, by facet: on a panel they apply at once, in a sheet the app applies them on `apply` */
  const model = defineModel<Record<string, string[]>>({ default: () => ({}) });

  defineSlots<Record<`facet-${string}`, () => unknown>>();

  const [defineFacets, reuseFacets] = createReusableTemplate();

  const open = ref(false);

  const items = computed(() => facets.map(({ id, label, options }) => ({
    value: id,
    label,
    options: options.map((option) => ({ ...option, description: option.count?.toString() })),
  })));

  const chips = computed(() => facets.flatMap(({ id, options }) => options
    .filter((option) => model.value[id]?.includes(option.value))
    .map((option) => option.label)));

  function apply(): void {
    emit('apply');
    open.value = false;
  }
</script>
