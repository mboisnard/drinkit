import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { defineNuxtModule } from 'nuxt/kit';
import { offlinePageOf } from './page.ts';

/** Writes the page the worker shows without network, in each language of the app, and links the manifest. */
export default defineNuxtModule({
  meta: { name: 'offline-page' },
  setup(_, nuxt) {
    const { i18nCatalog, pwa } = nuxt.options;
    const catalog = i18nCatalog && i18nCatalog.catalog;
    if (!catalog) {
      return;
    }

    const name = pwa && pwa.manifest && pwa.manifest.name;
    if (!name) {
      throw new Error('pwa-starter needs the name of the app in pwa.manifest.name');
    }

    const { locales = [], defaultLocale = 'en' } = nuxt.options.i18n;
    const texts = Object.fromEntries(locales.map((locale) => {
      const code = typeof locale === 'string' ? locale : locale.code;
      const messages = JSON.parse(readFileSync(resolve(nuxt.options.rootDir, catalog, `${code}.json`), 'utf8')) as Record<string, string>;

      return [code, {
        title: messages['pwa.offline.title'] ?? '',
        description: messages['pwa.offline.description'] ?? '',
        retry: messages['pwa.offline.retry'] ?? '',
      }];
    }));

    // The cache folder outlives the clean of the build folder. @vite-pwa/nuxt drops the .html of the files it caches:
    // the page is the index of a folder, which Nitro serves at /offline
    const assets = join(nuxt.options.buildDir, 'cache', 'pwa');
    mkdirSync(join(assets, 'offline'), { recursive: true });
    writeFileSync(join(assets, 'offline', 'index.html'), offlinePageOf(name, texts, defaultLocale));
    nuxt.options.nitro.publicAssets = [...nuxt.options.nitro.publicAssets ?? [], { dir: assets }];

    // The manifest exists only once built
    if (!nuxt.options.dev) {
      nuxt.options.app.head.link = [...nuxt.options.app.head.link ?? [], { rel: 'manifest', href: '/manifest.webmanifest' }];
    }
  },
});
