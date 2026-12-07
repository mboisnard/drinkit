import type { Page } from '@playwright/test';
import { http, HttpResponse } from 'msw';
import { expect, expectAccessible, test } from '@drinkit/test-starter/playwright';
import { BORDEAUX, cellarBackend, member } from './cellar-backend.ts';
import type { CellarBackend } from './cellar-backend.ts';

let backend: CellarBackend;

test.beforeEach(async ({ context, fakeBackend, baseURL }) => {
  backend = cellarBackend(fakeBackend);
  await backend.openSession(context, baseURL, member());
});

test('the cellars page is accessible', async ({ page, goto }) => {
  // Given
  await goto('/cellars', { waitUntil: 'hydration' });

  // When & Then
  await expectAccessible(page);
});

test('a cellar is deleted only once the member confirms it', async ({ page, goto }) => {
  // Given
  await goto('/cellars', { waitUntil: 'hydration' });

  // When
  await page.getByRole('button', { name: `Delete ${BORDEAUX.name}` }).click();

  // Then
  await expect(page.getByRole('dialog', { name: `Delete ${BORDEAUX.name}?` })).toBeVisible();
  expect(backend.cellarDeletion.executions).toBe(0);
});

test('the confirmation of a deletion says what is lost', async ({ page, goto }) => {
  // Given
  await goto('/cellars', { waitUntil: 'hydration' });

  // When
  await page.getByRole('button', { name: `Delete ${BORDEAUX.name}` }).click();

  // Then
  await expect(page.getByRole('dialog')).toHaveAccessibleDescription('The cellar is deleted for good.');
});

test('a cancelled deletion keeps the cellar', async ({ page, goto }) => {
  // Given
  await goto('/cellars', { waitUntil: 'hydration' });
  await page.getByRole('button', { name: `Delete ${BORDEAUX.name}` }).click();

  // When
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();

  // Then
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText(BORDEAUX.name)).toBeVisible();
  expect(backend.cellarDeletion.executions).toBe(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the confirmation of a deletion is accessible in ${colorScheme}`, async ({ page, goto }) => {
    // Given
    await page.emulateMedia({ colorScheme });
    await goto('/cellars', { waitUntil: 'hydration' });

    // When
    await page.getByRole('button', { name: `Delete ${BORDEAUX.name}` }).click();

    // Then
    await expect(page.getByRole('dialog')).toBeVisible();
    await expectAccessible(page);
  });
}

test('a member with no cellar is told so', async ({ page, goto, fakeBackend }) => {
  // Given
  fakeBackend.use(http.get('/drinkit/api/cellars', () => HttpResponse.json({ cellars: [] })));

  // When
  await goto('/cellars', { waitUntil: 'hydration' });

  // Then
  await expect(page.getByText('No cellar yet.')).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the cellars page with no cellar is accessible in ${colorScheme}`, async ({ page, goto, fakeBackend }) => {
    // Given
    fakeBackend.use(http.get('/drinkit/api/cellars', () => HttpResponse.json({ cellars: [] })));
    await page.emulateMedia({ colorScheme });

    // When
    await goto('/cellars', { waitUntil: 'hydration' });

    // Then
    await expectAccessible(page);
  });
}

test('after sign-out, the back button shows no cellar', async ({ page, goto }) => {
  // Given
  await goto('/cellars', { waitUntil: 'hydration' });
  await expect(page.getByText(BORDEAUX.name)).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL('/sign-in');

  // When
  await page.goBack();

  // Then
  await expect(page).toHaveURL('/sign-in?redirect=/cellars');
  await expect(page.getByText(BORDEAUX.name)).toHaveCount(0);
});

test('after sign-out, opening the cellars again asks to sign in', async ({ page, goto }) => {
  // Given
  await goto('/cellars', { waitUntil: 'hydration' });
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL('/sign-in');

  // When
  await goto('/cellars', { waitUntil: 'hydration' });

  // Then
  await expect(page).toHaveURL('/sign-in?redirect=/cellars');
  await expect(page.getByText(BORDEAUX.name)).toHaveCount(0);
});

test('a double click on delete deletes the cellar once, with no error', async ({ page, goto }) => {
  // Given
  await goto('/cellars', { waitUntil: 'hydration' });

  await page.getByRole('button', { name: `Delete ${BORDEAUX.name}` }).click();

  // When
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).dblclick();

  // Then
  await expect(page.getByText(BORDEAUX.name)).toHaveCount(0);
  await expect(page.getByRole('alert')).toHaveCount(0);
  expect(backend.cellarDeletion.executions).toBe(1);
});

test.describe('with an answer lost on the way back', () => {
  test.use({ ignoredConsoleErrors: [/status of 502/] });

  test('a deletion sent again after a lost answer reuses its key and deletes the cellar once', async ({ page, goto }) => {
    // Given
    backend.cellarDeletion.loseNextAnswer();
    await goto('/cellars', { waitUntil: 'hydration' });
    await deleteBordeaux(page);
    await expect(page.getByRole('alert')).toBeVisible();

    // When
    await deleteBordeaux(page);

    // Then
    await expect(page.getByText(BORDEAUX.name)).toHaveCount(0);
    await expect(page.getByRole('alert')).toHaveCount(0);
    expect(backend.cellarDeletion.executions).toBe(1);
    expect(new Set(backend.cellarDeletion.keys).size).toBe(1);
  });
});

test('a navigation that waits for the backend shows a loading bar until the page shows', async ({ page, goto, fakeBackend }) => {
  // Given
  const { promise: answered, resolve: answer } = Promise.withResolvers<null>();
  fakeBackend.use(http.get('/drinkit/api/cellars', async () => {
    await answered;

    return HttpResponse.json({ cellars: [BORDEAUX] });
  }));
  await goto('/', { waitUntil: 'hydration' });

  // When
  await page.getByRole('link', { name: 'My cellars' }).click();

  // Then
  await expect(page.getByRole('progressbar', { name: 'Loading the page' })).toBeVisible();
  answer(null);
  await expect(page.getByText(BORDEAUX.name)).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveCount(0);
});

test.describe('with a sign-out that fails', () => {
  // One pattern: Playwright reads a second item of the array as the options of the fixture
  test.use({ ignoredConsoleErrors: [/status of 500|Unhandled error/] });

  test('a failed sign-out shows its message and the reference of the error in an accessible toast', async ({ page, goto, fakeBackend }) => {
    // Given
    fakeBackend.use(http.post('/drinkit/api/auth/logout', () => HttpResponse.json(
      { title: 'Internal Server Error', status: 500, traceId: '4bf92f3577b34da6' },
      { status: 500, headers: { 'content-type': 'application/problem+json' } },
    )));
    await goto('/cellars', { waitUntil: 'hydration' });

    // When
    await page.getByRole('button', { name: 'Sign out' }).click();

    // Then
    const notifications = page.getByRole('region', { name: /Notifications/ });
    await expect(notifications).toContainText('Sign-out failed. Try again.');
    await expect(notifications).toContainText('Reference: 4bf92f3577b34da6');
    await expectAccessible(page);
  });
});

/** Deletes the Bordeaux cellar and confirms it. */
async function deleteBordeaux(page: Page): Promise<void> {
  await page.getByRole('button', { name: `Delete ${BORDEAUX.name}` }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
}

test.describe('with a backend that refuses the cellars during the server render', () => {
  // The browser reports the status of the page it was served
  test.use({ ignoredConsoleErrors: [/status of 503/] });

  test('the error page keeps the status of the problem the backend sent', async ({ page, goto, fakeBackend }) => {
    // Given
    fakeBackend.use(http.get('/drinkit/api/cellars', () => HttpResponse.json(
      { title: 'Service Unavailable', status: 503 },
      { status: 503, headers: { 'content-type': 'application/problem+json' } },
    )));

    // When
    await goto('/cellars', { waitUntil: 'hydration' });

    // Then
    await expect(page.getByText('503', { exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: 'Service Unavailable' })).toBeVisible();
  });
});
