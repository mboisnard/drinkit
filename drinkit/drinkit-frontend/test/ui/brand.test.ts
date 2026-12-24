import type { Page } from '@playwright/test';
import { http, HttpResponse } from 'msw';
import { expect, test } from '@drinkit/test-starter/playwright';
import { CURRENT_USER_PATH } from './cellar-backend.ts';

test.beforeEach(({ fakeBackend }) => {
  fakeBackend.use(http.get(CURRENT_USER_PATH, () => new HttpResponse(null, { status: 401 })));
});

async function barColor(page: Page): Promise<string | undefined> {
  return page.locator('meta[name="theme-color"]').evaluateAll((metas: HTMLMetaElement[]) => {
    const probe = document.createElement('i');
    probe.style.color = metas.find((meta) => matchMedia(meta.media).matches)?.content ?? '';

    return probe.style.color;
  });
}

for (const rel of ['icon', 'apple-touch-icon']) {
  test(`the app shows the logo of DrinkIt as its ${rel}`, async ({ page }) => {
    // Given
    await page.goto('/');
    const href = await page.locator(`link[rel="${rel}"]`).getAttribute('href');

    // When
    const image = await page.request.get(href ?? '');

    // Then
    expect(href).toMatch(/^\/brand\//);
    expect(image.headers()['content-type']).toMatch(/^image\//);
  });
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the bar of a phone in ${colorScheme} mode has the background of the page`, async ({ page }) => {
    // Given
    await page.emulateMedia({ colorScheme });

    // When
    await page.goto('/');

    // Then
    await expect(page.locator('body')).toHaveCSS('background-color', await barColor(page) ?? '');
  });
}
