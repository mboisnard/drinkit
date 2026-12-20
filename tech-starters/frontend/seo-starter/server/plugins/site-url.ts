import { defineNitroPlugin, useRuntimeConfig } from '#imports';
import type { NitroApp } from 'nitropack/types';

// The origin of the site is the one the app already serves its languages from, which an environment sets at runtime:
// without it, robots.txt and the sitemap would name the origin of the build
export default defineNitroPlugin((nitroApp: NitroApp) => {
  nitroApp.hooks.hook('site-config:init', ({ siteConfig }) => {
    siteConfig.push({ _context: 'i18n:baseUrl', url: useRuntimeConfig().public.i18n.baseUrl });
  });
});
