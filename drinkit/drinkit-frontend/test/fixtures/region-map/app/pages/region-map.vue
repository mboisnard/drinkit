<template>
  <main>
    <DkRegionMap
      :countries="COUNTRIES"
      :markers="MARKERS"
      :label="LABEL"
      :labels="LABELS"
    />
  </main>
</template>

<script setup lang="ts">
  import { DkRegionMap } from '#components';
  import { definePageMeta } from '#imports';

  definePageMeta({ auth: 'public' });

  const LABEL = 'Where the cellar comes from';
  const LABELS = { recenter: 'Show every place', list: 'The places of the cellar', unavailable: 'The map could not load', count: String };
  const COUNTRIES = [{ id: '250', label: 'France', count: 3 }];
  const MARKERS = [{ id: 'pauillac', label: 'Pauillac', family: 'wine' as const, count: 3, longitude: -0.75, latitude: 45.2 }];
</script>
