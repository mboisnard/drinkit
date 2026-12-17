import { expect, expectAccessible, test } from '@drinkit/test-starter/playwright';
import { cellarBackend, member } from './cellar-backend.ts';

test.use({ viewport: { width: 390, height: 700 } });

test.beforeEach(async ({ context, fakeBackend, baseURL }) => {
  await cellarBackend(fakeBackend).openSession(context, baseURL, member());
});

test('a signed-in page fits the width of a phone', async ({ page, goto }) => {
  // When
  await goto('/cellars', { waitUntil: 'hydration' });

  // Then
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('on a phone, the settings open from the menu', async ({ page, goto }) => {
  // Given
  await goto('/cellars', { waitUntil: 'hydration' });

  // When
  await page.getByRole('button', { name: 'Open menu' }).click();

  // Then
  await expect(page.getByRole('dialog').getByLabel('Theme')).toBeVisible();
});

test('a user who deletes their account is signed out, and asked to sign in again', async ({ page, goto }) => {
  // Given
  await goto('/cellars', { waitUntil: 'hydration' });
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete my account' }).click();

  // When
  await page.getByRole('dialog', { name: 'Delete your account?' }).getByRole('button', { name: 'Delete my account' }).click();

  // Then
  await expect(page).toHaveURL('/sign-in');
  await goto('/cellars', { waitUntil: 'hydration' });
  await expect(page).toHaveURL('/sign-in?redirect=/cellars');
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the confirmation of the account deletion is accessible in ${colorScheme}`, async ({ page, goto }) => {
    // Given
    await page.emulateMedia({ colorScheme });
    await goto('/cellars', { waitUntil: 'hydration' });
    await page.getByRole('button', { name: 'Open menu' }).click();

    // When
    await page.getByRole('dialog').getByRole('button', { name: 'Delete my account' }).click();

    // Then
    await expect(page.getByRole('dialog', { name: 'Delete your account?' })).toBeVisible();
    await expectAccessible(page);
  });
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`on a phone, the menu is accessible in ${colorScheme}`, async ({ page, goto }) => {
    // Given
    await page.emulateMedia({ colorScheme });
    await goto('/cellars', { waitUntil: 'hydration' });

    // When
    await page.getByRole('button', { name: 'Open menu' }).click();

    // Then
    await expect(page.getByRole('dialog')).toBeVisible();
    await expectAccessible(page);
  });
}
