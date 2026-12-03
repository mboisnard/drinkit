import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { defineNuxtConfig } from 'nuxt/config';

export default defineNuxtConfig({
  extends: ['@drinkit/nuxt-starter'],
  modules: ['@nuxt/ui'],
  css: [fileURLToPath(new URL('app/assets/css/main.css', import.meta.url))],
  colorMode: {
    // Nuxt UI pauses the transitions while the mode changes with a style added without a nonce, which the CSP refuses
    disableTransition: false,
    // Read by the server, which renders the page in the chosen mode rather than letting the browser fix it
    storage: 'cookie',
  },
  // Geist served by the app from the packages of this layer: no font provider is asked, at build as in the browser
  fonts: {
    // From this layer: @nuxt/fonts looks from the app, where pnpm links none of the packages of a layer
    npm: { remote: false, resolve: createRequire(import.meta.url).resolve },
    providers: { google: false, googleicons: false, bunny: false, fontshare: false, fontsource: false, adobe: false },
    families: [
      { name: 'Geist', provider: 'npm', providerOptions: { npm: fontsource('geist') } },
      { name: 'Geist Mono', provider: 'npm', providerOptions: { npm: fontsource('geist-mono') } },
    ],
  },
});

// Its stylesheet names the family Geist Variable: reading the whole file keeps the faces under the name Geist
function fontsource(slug: string): { package: string; file: string } {
  return { package: `@fontsource-variable/${slug}`, file: 'index.css' };
}
