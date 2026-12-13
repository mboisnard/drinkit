import { useNuxtApp, useRouter } from '#app';
import { START_LOCATION } from 'vue-router';

/** Moves the focus to the heading of each page a client navigation opens, and gives the skip link its target */
export function useHeadingFocus(): { focusHeading: () => void } {
  const nuxtApp = useNuxtApp();
  // The first load keeps the focus at the top of the page, where the skip link is the first stop
  let navigated = false;

  useRouter().afterEach((to, from) => {
    navigated = from !== START_LOCATION && to.path !== from.path;
  });

  nuxtApp.hook('page:finish', () => {
    if (navigated) {
      navigated = false;
      focusHeading();
    }
  });

  return { focusHeading };
}

function focusHeading(): void {
  const heading = document.querySelector<HTMLElement>('main h1');
  if (heading) {
    heading.tabIndex = -1;
    heading.focus();
  }
}
