import { createRequire } from 'node:module';
import { join } from 'node:path';
import { defineNuxtConfig } from 'nuxt/config';
import tokens from '@drinkit/design-tokens/tokens.json' with { type: 'json' };

const background = tokens.tokens['ui.bg'];

export default defineNuxtConfig({
  extends: ['@drinkit/nuxt-starter'],
  modules: ['@nuxt/ui'],
  // A Dk component sits in its folder beside its story and its props type: only its .vue is a component
  components: [{ path: join(import.meta.dirname, 'app/components'), extensions: ['vue'] }],
  app: {
    head: {
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/brand/symbol.svg' },
        { rel: 'apple-touch-icon', href: '/brand/icon-apple-touch-180.png' },
      ],
      // The bar of a phone: a meta reads no CSS variable
      meta: [
        { name: 'theme-color', media: '(prefers-color-scheme: light)', content: background.light.value },
        { name: 'theme-color', media: '(prefers-color-scheme: dark)', content: background.dark.value },
      ],
    },
  },
  css: [join(import.meta.dirname, 'app/assets/css/main.css')],
  colorMode: {
    // Nuxt UI pauses the transitions while the mode changes with a style added without a nonce, which the CSP refuses
    disableTransition: false,
    // Read by the server, which renders the page in the chosen mode rather than letting the browser fix it
    storage: 'cookie',
  },
  nitro: { publicAssets: [{ dir: join(import.meta.dirname, 'app/assets/brand'), baseURL: '/brand' }] },
  // The type-aware lint reads no .vue file: the shim types a component there, while vue-tsc keeps reading its props
  typescript: { shim: true },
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
  icon: {
    // Inline SVG: the CSS mode draws an icon as a mask, which drops the liquid of a drink icon, and one shown after
    // hydration injects a style without a nonce, which the CSP refuses
    mode: 'svg',
    customCollections: [{ prefix: 'drinkit', dir: join(import.meta.dirname, 'app/assets/icons') }],
  },
});

// Its stylesheet names the family Geist Variable: reading the whole file keeps the faces under the name Geist
function fontsource(slug: string): { package: string; file: string } {
  return { package: `@fontsource-variable/${slug}`, file: 'index.css' };
}
