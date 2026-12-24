import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { defineNuxtModule, useLogger } from 'nuxt/kit';

interface DocsEntry { id: string; title: string }

function isDocsEntry(entry: unknown): entry is DocsEntry {
  return typeof entry === 'object' && entry !== null && 'type' in entry && entry.type === 'docs'
    && 'id' in entry && typeof entry.id === 'string' && 'title' in entry && typeof entry.title === 'string';
}

// The docs pages of the index that build-storybook writes
function docsOf(index: unknown): DocsEntry[] {
  const entries: unknown = typeof index === 'object' && index !== null && 'entries' in index ? index.entries : {};

  return Object.values(typeof entries === 'object' && entries !== null ? entries : {}).filter(isDocsEntry);
}

// Serves the built Storybook under /storybook and gives each of its docs pages a page of the site, under the Design
// system tab, that embeds it. The pages are gitignored and written at each start, from the index of the build.
export default defineNuxtModule({
  meta: { name: 'storybook-pages' },
  setup(_options, nuxt) {
    const build = resolve(nuxt.options.rootDir, '../design-system/design-system/storybook-static');
    const pages = join(nuxt.options.rootDir, 'content/en/4.design-system');
    rmSync(pages, { recursive: true, force: true });

    if (!existsSync(join(build, 'index.json'))) {
      useLogger('storybook-pages').warn('No Storybook build: run pnpm --filter @drinkit/design-system build-storybook');
      return;
    }

    nuxt.hook('nitro:config', (config) => {
      config.publicAssets = [...(config.publicAssets ?? []), { dir: build, baseURL: '/storybook' }];
      // Storybook is no page of Nuxt: the crawl of its links would fail on it
      config.prerender = { ...config.prerender, ignore: [...(config.prerender?.ignore ?? []), /\/storybook\//] };
    });
    // The copy of the public assets leaves out the files that start with -, as Nuxt ignores them, and Storybook names
    // some of its chunks so
    nuxt.hook('nitro:build:public-assets', (nitro) => {
      cpSync(build, join(nitro.options.output.publicDir, 'storybook'), { recursive: true });
    });

    const docs = docsOf(JSON.parse(readFileSync(join(build, 'index.json'), 'utf8')));
    const orders = new Map<string, number>();

    write(join(pages, '.navigation.yml'), 'title: Design system\nicon: i-lucide-palette\nstep: 8\ntile: primary\n');
    for (const entry of docs) {
      const segments = entry.title.split('/');
      let folder = pages;
      segments.forEach((segment, depth) => {
        const key = segments.slice(0, depth + 1).join('/');
        const order = orders.get(key) ?? orders.size + 1;
        orders.set(key, order);
        if (depth === segments.length - 1) {
          write(join(folder, `${[String(order).padStart(3, '0'), slugOf(segment)].join('.')}.md`), pageOf(entry.id, segment));
          return;
        }
        folder = join(folder, [String(order).padStart(3, '0'), slugOf(segment)].join('.'));
        write(join(folder, '.navigation.yml'), `title: ${JSON.stringify(segment)}\n`);
      });
    }
  },
});

function pageOf(id: string, title: string) {
  const story = `/drinkit/storybook/?path=/docs/${id}`;
  return `---\ntitle: ${JSON.stringify(title)}\nwide: true\nlinks:\n  - label: Open in Storybook\n    icon: i-lucide-external-link\n`
    + `    to: ${story}\n    target: _blank\n    external: true\n---\n\n:storybook-frame{id="${id}"}\n`;
}

function slugOf(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function write(path: string, content: string) {
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, content);
}
