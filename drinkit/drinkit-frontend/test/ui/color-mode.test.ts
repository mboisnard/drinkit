import type { Page } from '@playwright/test';
import { expect, expectAccessible, test } from '@drinkit/test-starter/playwright';
import { cellarBackend, member } from './cellar-backend.ts';

const LIGHT = 'var(--color-oak-25)';
const DARK = 'var(--color-oak-975)';

test.beforeEach(async ({ context, fakeBackend, baseURL }) => {
  await cellarBackend(fakeBackend).openSession(context, baseURL, member());
});

test('the color mode script of a page carries the nonce of its response', async ({ request }) => {
  // When
  const page = await request.get('/cellars');

  // Then
  const nonce = /'nonce-([^']+)'/.exec(page.headers()['content-security-policy'] ?? '')?.[1];
  const script = /<script\b([^>]*)>[^<]*nuxt-color-mode/.exec(await page.text())?.[1];
  expect(script).toContain(`nonce="${nonce ?? 'missing'}"`);
});

test('the server renders the theme the user chose, so the browser has nothing to correct', async ({ page, context, baseURL }) => {
  // Given
  await context.addCookies([{ name: 'nuxt-color-mode', value: 'dark', url: baseURL }]);

  // When
  const response = await page.request.get('/cellars');

  // Then
  const theme = /Theme\s*<select[^>]*>([\s\S]*?)<\/select>/.exec(await response.text())?.[1] ?? '';
  expect(/<option[^>]*value="(\w+)"[^>]*selected/.exec(theme)?.[1]).toBe('dark');
});

test('a page on a dark system turns dark through a color mode script the policy does not refuse', async ({ page, goto }) => {
  // Given
  await page.emulateMedia({ colorScheme: 'dark' });

  // When
  await goto('/cellars', { waitUntil: 'hydration' });

  // Then
  await expect(page.locator('body')).toHaveCSS('background-color', await colorOf(page, DARK));
});

test('a user who picks dark keeps it after a reload', async ({ page, goto }) => {
  // Given
  await goto('/cellars', { waitUntil: 'hydration' });
  await page.getByLabel('Theme').selectOption('Dark');

  // When
  await page.reload();

  // Then
  await expect(page.locator('body')).toHaveCSS('background-color', await colorOf(page, DARK));
  await expect(page.getByLabel('Theme')).toHaveValue('dark');
});

test('a user who picks light keeps it after a reload, on a dark system', async ({ page, goto }) => {
  // Given
  await page.emulateMedia({ colorScheme: 'dark' });
  await goto('/cellars', { waitUntil: 'hydration' });
  await page.getByLabel('Theme').selectOption('Light');

  // When
  await page.reload();

  // Then
  await expect(page.locator('body')).toHaveCSS('background-color', await colorOf(page, LIGHT));
  await expect(page.getByLabel('Theme')).toHaveValue('light');
});

test('a user who picks auto follows the system after a reload', async ({ page, goto }) => {
  // Given
  await goto('/cellars', { waitUntil: 'hydration' });
  await page.getByLabel('Theme').selectOption('Dark');
  await page.getByLabel('Theme').selectOption('Auto');
  await page.emulateMedia({ colorScheme: 'dark' });

  // When
  await page.reload();

  // Then
  await expect(page.locator('body')).toHaveCSS('background-color', await colorOf(page, DARK));
  await expect(page.getByLabel('Theme')).toHaveValue('system');
});

test('the themes are named in the language the member picks', async ({ page, goto }) => {
  // Given
  await goto('/cellars', { waitUntil: 'hydration' });

  // When
  await page.getByLabel('Language').selectOption('fr');

  // Then
  await expect(page.getByLabel('Thème').getByRole('option')).toHaveText(['Auto', 'Clair', 'Sombre']);
});

test('a signed-in page stays accessible in dark', async ({ page, goto }) => {
  // Given
  await page.emulateMedia({ colorScheme: 'dark' });
  await goto('/cellars', { waitUntil: 'hydration' });

  // When & Then
  await expectAccessible(page);
});

/** The color the browser computes for a CSS value, so that two notations of one color compare equal */
async function colorOf(page: Page, value: string): Promise<string> {
  return page.evaluate((color) => {
    const probe = document.body.appendChild(document.createElement('div'));
    probe.style.color = color;
    return getComputedStyle(probe).color;
  }, value);
}
