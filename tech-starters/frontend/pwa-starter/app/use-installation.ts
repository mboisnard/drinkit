import { computed } from 'vue';
import type { ComputedRef } from 'vue';
import { useNuxtApp } from '#app';
import type { NuxtApp } from '#app';

/** `prompt`: the browser asks the user itself. `share-menu`: on iOS, only the user can, from the Share menu. */
export type InstallationWay = 'prompt' | 'share-menu';

export interface Installation {
  /** How the user can install the app, or none: already installed, or a browser that does not offer it. */
  way: ComputedRef<InstallationWay | undefined>;
  /** Opens the prompt of the browser. */
  install: () => Promise<void>;
}

/** The installation of the app on the home screen or the desktop, known in the browser once the page is hydrated. */
export function useInstallation(): Installation {
  // The module types it as always there, but gives it neither on the server nor in development
  const pwa = useNuxtApp().$pwa as NuxtApp['$pwa'] | undefined;

  return {
    way: computed(() => {
      if (pwa?.isPWAInstalled !== false) {
        return undefined;
      }

      return pwa.showInstallPrompt ? 'prompt' : shareMenuOfIos();
    }),
    install: async () => {
      await pwa?.install();
    },
  };
}

// Safari has no event for it. An iPad presents itself as a Mac, the only one with a touch screen
function shareMenuOfIos(): InstallationWay | undefined {
  const { userAgent, maxTouchPoints } = navigator;

  return /iPhone|iPad|iPod/.test(userAgent) || (userAgent.includes('Macintosh') && maxTouchPoints > 1) ? 'share-menu' : undefined;
}
