import type { Page } from '@playwright/test';
import { expect, expectAccessible, test } from '@drinkit/test-starter/playwright';
import { BORDEAUX, cellarBackend, member } from './cellar-backend.ts';

// The browser reports each page it could not reach
test.use({ ignoredConsoleErrors: [/ERR_INTERNET_DISCONNECTED/] });

test.beforeEach(async ({ context, fakeBackend, baseURL }) => {
  await cellarBackend(fakeBackend).openSession(context, baseURL, member());
});

async function visitThenLoseNetwork(page: Page): Promise<void> {
  await visit(page);
  await page.context().setOffline(true);
}

// The worker answers the pages opened after the one that registered it
async function visit(page: Page): Promise<void> {
  await page.goto('/cellars');
  await page.evaluate(() => navigator.serviceWorker.ready);
}

function cachedPaths(page: Page): Promise<string[]> {
  return page.evaluate(async () => {
    const caches = await Promise.all((await window.caches.keys()).map((name) => window.caches.open(name)));
    const requests = await Promise.all(caches.map((cache) => cache.keys()));

    return requests.flat().map(({ url }) => new URL(url).pathname);
  });
}

function workers(page: Page): Promise<Array<string | null>> {
  return page.evaluate(async () => (await navigator.serviceWorker.getRegistrations())
    .map(({ active }) => active && new URL(active.scriptURL).pathname));
}

for (const { locale, title, retry } of [
  { locale: 'en-US', title: 'You are offline', retry: 'Try again' },
  { locale: 'fr-CA', title: 'Vous êtes hors ligne', retry: 'Réessayer' },
  { locale: 'de-DE', title: 'You are offline', retry: 'Try again' },
]) {
  test.describe(`in a browser in ${locale}`, () => {
    test.use({ locale });

    test('a page opened without network says so in the language of the browser', async ({ page }) => {
      // Given
      await visitThenLoseNetwork(page);

      // When
      await page.goto('/cellars');

      // Then
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
      await expect(page.getByRole('heading')).toHaveCount(1);
      await expect(page.getByRole('link', { name: retry })).toBeVisible();
      await expect(page).toHaveTitle(`${title} · DrinkIt`);
    });
  });
}

test('the offline page leads back to the page asked for once the network is back', async ({ page }) => {
  // Given
  await visitThenLoseNetwork(page);
  await page.goto('/cellars');
  await page.context().setOffline(false);

  // When
  await page.getByRole('link', { name: 'Try again' }).click();

  // Then
  await expect(page.getByText(BORDEAUX.name)).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the offline page is accessible in ${colorScheme}`, async ({ page }) => {
    // Given
    await page.emulateMedia({ colorScheme });
    await visitThenLoseNetwork(page);

    // When
    await page.goto('/cellars');

    // Then
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectAccessible(page);
  });
}

test.describe('with a script injected into the offline page', () => {
  test.use({ ignoredConsoleErrors: [/ERR_INTERNET_DISCONNECTED|Content Security Policy/] });

  test('the page does not run it', async ({ page }) => {
    // Given
    await visitThenLoseNetwork(page);
    await page.goto('/cellars');

    // When
    await page.evaluate(() => {
      const script = document.createElement('script');
      script.textContent = 'document.title = "injected"';
      document.body.append(script);
    });

    // Then
    await expect(page).toHaveTitle('You are offline · DrinkIt');
  });
});

test('with the network on, the worker lets the server render each page with the data of its user', async ({ page }) => {
  // Given
  await visit(page);

  // When
  const response = await page.goto('/cellars');

  // Then
  expect({ throughTheWorker: response?.fromServiceWorker(), cellar: (await response?.text())?.includes(BORDEAUX.name) })
    .toStrictEqual({ throughTheWorker: true, cellar: true });
});

test('the browser keeps no answer of the API and no page of a user, even once they sign out', async ({ page, goto }) => {
  // Given
  await visit(page);
  await goto('/cellars', { waitUntil: 'hydration' });
  const signedIn = await cachedPaths(page);

  // When
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL('/sign-in');

  // Then
  const signedOut = await cachedPaths(page);
  const ofNoUser = /^\/(?:offline|manifest\.webmanifest|_nuxt\/.+)$/;
  expect(signedIn).toContain('/offline');
  expect([...signedIn, ...signedOut].filter((path) => !ofNoUser.test(path))).toStrictEqual([]);
});

test('a single worker is registered, the same one at the next visit', async ({ page, goto }) => {
  // Given
  await visit(page);
  const first = await workers(page);

  // When
  await goto('/cellars', { waitUntil: 'hydration' });
  await page.evaluate(() => navigator.serviceWorker.ready);

  // Then
  expect({ first, next: await workers(page) }).toStrictEqual({ first: ['/sw.js'], next: ['/sw.js'] });
});
