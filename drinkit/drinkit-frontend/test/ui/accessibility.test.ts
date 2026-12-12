import { expect, expectAccessible, test } from '@drinkit/test-starter/playwright';
import { cellarBackend, member } from './cellar-backend.ts';

test.describe('a visitor', () => {
  test.beforeEach(({ fakeBackend }) => {
    cellarBackend(fakeBackend);
  });

  for (const path of ['/', '/fr', '/sign-in', '/fr/sign-in']) {
    for (const colorScheme of ['light', 'dark'] as const) {
      test(`${path} is accessible in ${colorScheme}`, async ({ page, goto }) => {
        // Given
        await page.emulateMedia({ colorScheme });

        // When
        await goto(path, { waitUntil: 'hydration' });

        // Then
        await expectAccessible(page);
      });
    }
  }

  test('the first Tab of a page reaches the skip link', async ({ page, goto }) => {
    // Given
    await goto('/', { waitUntil: 'hydration' });

    // When
    await page.keyboard.press('Tab');

    // Then
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  });

  test('a client navigation moves the focus to the heading of the new page', async ({ page, goto }) => {
    // Given
    await goto('/', { waitUntil: 'hydration' });

    // When
    await page.getByRole('link', { name: 'Sign in' }).click();

    // Then
    await expect(page.getByRole('heading', { level: 1, name: 'Sign in' })).toBeFocused();
  });

  test('a client navigation announces the new page', async ({ page, goto }) => {
    // Given
    await goto('/', { waitUntil: 'hydration' });

    // When
    await page.getByRole('link', { name: 'Sign in' }).click();

    // Then
    await expect(page.locator('.nuxt-route-announcer')).toHaveText('Sign in · DrinkIt');
  });
});

test('the skip link takes the focus past the header, to the heading of the page', async ({ page, goto, context, fakeBackend, baseURL }) => {
  // Given
  await cellarBackend(fakeBackend).openSession(context, baseURL, member());
  await goto('/cellars', { waitUntil: 'hydration' });
  await page.keyboard.press('Tab');

  // When
  await page.keyboard.press('Enter');

  // Then
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
});
