import { computed, inject } from 'vue';
import type { Ref } from 'vue';
import type { ContentNavigationItem } from '@nuxt/content';

type Folder = ContentNavigationItem & { icon?: string; step?: number; tile?: string };

/** The closest folder with an icon above a page, which names its section, and the whole trail down to the page */
export function useSectionFolder(path: () => string) {
  const navigation = inject<Ref<ContentNavigationItem[]>>('navigation');

  const trail = computed(() => findTrail(navigation?.value ?? [], path()) ?? []);
  const folder = computed(() => trail.value.findLast((item): item is Folder => Boolean(item.icon)));

  return { navigation, trail, folder };
}

function findTrail(items: ContentNavigationItem[], path: string): ContentNavigationItem[] | undefined {
  for (const item of items) {
    if (!item.children?.length) {
      if (item.path === path) return [];
      continue;
    }

    const below = findTrail(item.children, path);
    if (below) return [item, ...below];
  }
}
