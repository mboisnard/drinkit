import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { defineNuxtConfig } from 'nuxt/config';

// The link check: a build nobody serves, which prerenders the pages a visitor reaches so that the checker reads them
const linkCheck = process.env.NUXT_SEO_LINK_CHECK === 'true';
const LINK_CHECK_OUTPUT = 'node_modules/.cache/nuxt/link-check';

export default defineNuxtConfig({
  extends: ['@drinkit/nuxt-starter'],
  modules: ['@nuxtjs/seo'],
  // A staging server runs with NODE_ENV=production too: only NUXT_SITE_INDEXABLE=true opens a site to search engines
  site: { indexable: false },
  // A page stays out of the index and of the sitemap until the app opens it
  routeRules: {
    '/**': { robots: false },
  },
  nitro: linkCheck ? { output: { dir: LINK_CHECK_OUTPUT } } : {},
  hooks: {
    // The checker fails on its errors only, while a broken link is a warning: the visitor is redirected to sign in
    close: async ({ options }) => {
      if (!linkCheck) {
        return;
      }

      const report = await readFile(join(options.rootDir, LINK_CHECK_OUTPUT, 'link-checker-report.json'), 'utf8');
      if ((JSON.parse(report) as unknown[]).length > 0) {
        throw new Error(`The link checker found issues:\n${report}`);
      }
    },
  },
  linkChecker: { report: { json: true } },
  prerender: linkCheck ? { crawlLinks: true, routes: ['/'] } : {},
  // The assets of past builds need a store every deployment shares: in node_modules, parallel builds corrupt it
  skewProtection: { bundleAssets: false },
});
