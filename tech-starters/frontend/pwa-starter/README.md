# PWA Starter

A frontend [tech starter](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/1.engineering/2.architecture/6.tech-starters.md)
that lets a browser install a Nuxt app on a phone or a computer, and shows a page of the app's own when the network
drops. It adds [`@vite-pwa/nuxt`](https://github.com/vite-pwa/nuxt), set for an app rendered on the server. The starter
is a [Nuxt layer](https://nuxt.com/docs/guide/going-further/layers) that extends
[`nuxt-starter`](../nuxt-starter/README.md), published in the pnpm workspace as `@drinkit/pwa-starter`.
[ADR 034](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/2.decisions/034-install-the-web-app-on-phones-as-a-progressive-web-app.md)
records why.

## How it works

```mermaid
flowchart LR
    Page["A page is opened"] --> Worker["The worker<br/>/sw.js"]
    Worker -- "network on" --> Server["The page, rendered<br/>by the server"]
    Worker -- "network off" --> Offline["/offline, from the cache"]
```

- **The worker** handles the pages only, and caches the offline page, the manifest and the build files Nuxt uses to
  notice a new version. No page and no API answer goes in its caches, since both hold the data of a user.
- **The offline page** is one static file, written at build from the [catalog](../i18n-starter/README.md) in every
  locale of the app. It shows the first language of the browser the app speaks, or else the default locale, and
  carries its own content security policy.
- **A new worker** waits for the last tab to close, so it never reloads a page in use.

The worker and the manifest exist in a built app only, not under `nuxt dev`.

## Usage

The app depends on `@drinkit/pwa-starter` as `workspace:*`, lists it in its `extends`, and describes itself in the
manifest:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  extends: ['@drinkit/nuxt-starter', '@drinkit/pwa-starter'],
  pwa: {
    manifest: {
      id: '/',
      name: 'DrinkIt',
      short_name: 'DrinkIt',
      description: 'Your wine and spirit cellars, in one place.',
      start_url: '/cellars',
      theme_color: '#ffffff',
      background_color: '#ffffff',
      icons: [
        { src: '/icons/192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icons/512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
  },
});
```

`useInstallation()` tells how the user can install the app:

```ts
import { useInstallation } from '@drinkit/pwa-starter/use-installation';

const { way, install } = useInstallation();
```

| `way` | When | What the app shows |
|---|---|---|
| `prompt` | The browser offers the installation | A button that calls `install()` |
| `share-menu` | iOS, where only the user can start it | The steps of the Share menu |
| `undefined` | Already installed, not offered, or not hydrated yet | Nothing |

## Configuration

| Key of `nuxt.config.ts` | What it sets | Default |
|---|---|---|
| `pwa.manifest` | The [manifest](https://developer.mozilla.org/docs/Web/Progressive_web_apps/Manifest) of the app. The build stops without a `name` | none, and the `description` of the app's `package.json` |
| `i18nCatalog.catalog` | The folder of the catalog, from `i18n-starter`. Without it, the app gets neither the offline page nor the link to its manifest | none |
| `i18n.locales`, `i18n.defaultLocale` | The languages of the offline page, from `i18n-starter` | those of the app |

The texts of the offline page are the keys of the catalog under `pwa.offline`.

## Tests

The languages and the escaping of the offline page are unit tests. The UI tests of `drinkit-frontend` prove the rest
on the built app: `offline.test.ts` cuts the network and reads the caches, `installation.test.ts` asks a full
Chromium whether the app can be installed, since the headless shell of the other tests says yes to any page.

## Limits

- Without network, the user sees no data.
- The app is served from the root of its origin: the paths of the manifest and of the offline page ignore
  `app.baseURL`.
- The UI tests send the event of the installation prompt themselves, since a headless Chromium never does.
