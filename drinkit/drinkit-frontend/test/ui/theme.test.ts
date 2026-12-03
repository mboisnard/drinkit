import type { Page } from '@playwright/test';
import { http, HttpResponse } from 'msw';
import { expect, test } from '@drinkit/test-starter/playwright';
import { CURRENT_USER_PATH } from './cellar-backend.ts';

test.beforeEach(({ fakeBackend }) => {
  fakeBackend.use(http.get(CURRENT_USER_PATH, () => new HttpResponse(null, { status: 401 })));
});

test('a page renders on the background of the DrinkIt tokens', async ({ page, goto }) => {
  // When
  await goto('/', { waitUntil: 'hydration' });

  // Then
  await expect(page.locator('body')).toHaveCSS('background-color', await colorOf(page, 'var(--color-oak-25)'));
});

test('the accent of a page is cognac', async ({ page, goto }) => {
  // When
  await goto('/', { waitUntil: 'hydration' });

  // Then
  expect(await colorOf(page, 'var(--ui-primary)')).toBe(await colorOf(page, 'var(--color-cognac-600)'));
});

/** The color the browser computes for a CSS value, so that two notations of one color compare equal */
async function colorOf(page: Page, value: string): Promise<string> {
  return page.evaluate((color) => {
    const probe = document.body.appendChild(document.createElement('div'));
    probe.style.color = color;
    return getComputedStyle(probe).color;
  }, value);
}
