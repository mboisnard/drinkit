<template>
  <div class="grid gap-3">
    <div
      ref="frame"
      class="relative aspect-[8/5] overflow-hidden rounded-lg border border-default bg-muted"
    >
      <svg
        v-if="world"
        :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
        role="group"
        :aria-label="label"
        class="size-full"
      >
        <path
          v-for="country in shapes"
          :key="country.key"
          :d="country.d"
          class="fill-(--ui-bg) stroke-(--ui-border-accented)"
          stroke-width="0.5"
        />
        <path
          v-for="country in shapes.filter((shape) => shape.count)"
          :key="`tint-${country.key}`"
          :d="country.d"
          class="fill-primary"
          :fill-opacity="tintOf(country.count)"
        />
        <g
          v-for="pin in pins"
          :key="pin.members[0]?.marker.id"
          :transform="`translate(${pin.x} ${pin.y})`"
          role="button"
          tabindex="0"
          :aria-label="labelOf(pin)"
          class="cursor-pointer outline-primary focus-visible:outline-2"
          @click="choose(pin)"
          @keydown.enter.space.prevent="choose(pin)"
        >
          <circle
            :r="gap / 2"
            fill="transparent"
          />
          <circle
            :r="PIN_RADIUS"
            class="fill-(--ui-bg)"
          />
          <circle
            v-for="segment in ringOf(pin.members.map(({ marker }) => marker), RING)"
            :key="segment.family"
            :r="PIN_RADIUS"
            fill="none"
            stroke-width="4"
            transform="rotate(-90)"
            :stroke-dasharray="`${segment.length} ${RING}`"
            :stroke-dashoffset="-segment.offset"
            :class="`dk-fam-${segment.family} stroke-(--dk-icon-accent)`"
          />
          <text
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-(--ui-text-highlighted) font-mono text-[11px] font-semibold"
          >
            {{ pin.count }}
          </text>
        </g>
      </svg>
      <p
        v-if="unavailable"
        class="grid size-full place-items-center p-4 text-center text-sm text-muted"
      >
        {{ labels.unavailable }}
      </p>
      <UButton
        v-if="focus"
        icon="i-lucide-locate-fixed"
        color="neutral"
        variant="outline"
        class="absolute top-2 right-2 size-(--dk-target-min) justify-center bg-default"
        :aria-label="labels.recenter"
        @click="focus = undefined"
      />
    </div>
    <ul
      :aria-label="labels.list"
      class="grid gap-1 text-sm"
    >
      <li
        v-for="item in listed"
        :key="item.key"
        class="flex items-center gap-2"
      >
        <span
          class="size-2.5 rounded-full"
          :class="item.family ? `dk-fam-${item.family} bg-(--dk-icon-accent)` : 'bg-primary/40'"
          aria-hidden="true"
        />
        <span class="flex-1">{{ item.label }}</span>
        <span class="font-mono text-muted">{{ labels.count(item.count) }}</span>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, shallowRef, useTemplateRef, watch } from 'vue';
  import { UButton } from '#components';
  import { useCssVar, useElementSize } from '@vueuse/core';
  import { geoCircle, geoMercator, geoPath } from 'd3-geo';
  import type { ExtendedFeature, GeoPermissibleObjects } from 'd3-geo';
  import { feature } from 'topojson-client';
  import worldUrl from 'world-atlas/countries-50m.json?url';
  import { clustersOf, pinGapOf, ringOf, spreadOf } from './region-map.ts';
  import type { Cluster } from './region-map.ts';
  import type { DkRegionMapProps, RegionMapMarker } from './types.ts';

  interface Placed {
    marker: RegionMapMarker;
    x: number;
    y: number;
    count: number;
  }

  const { countries, markers = [], label, labels } = defineProps<DkRegionMapProps>();

  const emit = defineEmits<{
    /** A pin of one place was chosen, by its id */
    select: [id: string];
  }>();

  const WIDTH = 640;
  const HEIGHT = 400;
  const PADDING = 24;
  const PIN_RADIUS = 14;
  const RING = 2 * Math.PI * PIN_RADIUS;
  const ANTARCTICA = '010';
  const TINT_STEPS = [1, 4, 6, 10, 13];
  const TINTS = [0.06, 0.2, 0.35, 0.5, 0.65, 0.8];

  const world = shallowRef<ExtendedFeature[]>();
  const focus = shallowRef<RegionMapMarker[]>();
  const unavailable = shallowRef(false);

  const listed = computed(() => [
    ...countries.toSorted((one, other) => other.count - one.count)
      .map((country) => ({ key: `country-${country.id}`, label: country.label, count: country.count, family: undefined })),
    ...markers.map((marker) => ({ key: `marker-${marker.id}`, label: marker.label, count: marker.count, family: marker.family })),
  ]);

  const frame = useTemplateRef('frame');
  const { width } = useElementSize(frame);
  const target = useCssVar('--dk-target-min', frame);

  // The SVG scales with its frame: a hit area of the target size on screen takes more of its units as it narrows
  const gap = computed(() => pinGapOf({
    target: Number.parseFloat(target.value ?? '') || 0,
    drawn: PIN_RADIUS * 2,
    width: width.value,
    viewWidth: WIDTH,
  }));

  // Framed on the places shown, each with a margin around it, or on the whole world when there is none
  const projection = computed(() => {
    const places = focus.value ?? markers;
    const margin = focus.value ? 0.5 : 2;
    const frame: GeoPermissibleObjects = places.length
      ? { type: 'GeometryCollection', geometries: places.map((place) => geoCircle().center([place.longitude, place.latitude]).radius(margin)()) }
      : { type: 'FeatureCollection', features: world.value ?? [] };
    return geoMercator().fitExtent([[PADDING, PADDING], [WIDTH - PADDING, HEIGHT - PADDING]], frame);
  });

  const shapes = computed(() => {
    const path = geoPath(projection.value);
    const counts = new Map(countries.map((country) => [country.id, country.count]));
    return (world.value ?? []).map((country) => ({
      key: String(country.id ?? country.properties?.name),
      d: path(country) ?? '',
      count: counts.get(String(country.id)) ?? 0,
    }));
  });

  // Zoomed on a group, the places that still crowd open into a ring rather than group again
  const pins = computed(() => {
    const clusters = clustersOf((focus.value ?? markers).map((marker) => {
      const [x = 0, y = 0] = projection.value([marker.longitude, marker.latitude]) ?? [];
      return { marker, x, y, count: marker.count };
    }), gap.value);
    const view = { width: WIDTH, height: HEIGHT };
    return focus.value ? clusters.flatMap((cluster) => spreadOf(cluster, gap.value + 4, view)) : clusters;
  });

  watch(() => markers, () => {
    focus.value = undefined;
  });

  onMounted(async () => {
    // Fetched from the app once a map shows: its countries weigh more than the rest of a page
    try {
      const response = await fetch(worldUrl);
      if (!response.ok) {
        throw new Error(`The countries of the map answered ${String(response.status)}`);
      }

      const topology = await response.json() as Parameters<typeof feature>[0];
      const countriesObject = topology.objects.countries as Parameters<typeof feature>[1];
      const { features } = feature(topology, countriesObject) as unknown as { features: ExtendedFeature[] };
      world.value = features.filter((country) => country.id !== ANTARCTICA);
    } catch {
      unavailable.value = true;
    }
  });

  function tintOf(count: number): number {
    return TINTS[TINT_STEPS.filter((step) => count >= step).length] ?? 0;
  }

  function labelOf(pin: Cluster<Placed>): string {
    const [only] = pin.members;
    return pin.members.length === 1 && only ? `${only.marker.label}, ${labels.count(pin.count)}` : labels.count(pin.count);
  }

  function choose(pin: Cluster<Placed>): void {
    if (pin.members.length > 1) {
      focus.value = pin.members.map(({ marker }) => marker);
    } else if (pin.members[0]) {
      emit('select', pin.members[0].marker.id);
    }
  }
</script>
