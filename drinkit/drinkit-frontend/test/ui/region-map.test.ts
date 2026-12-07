import { fileURLToPath } from 'node:url';
import { http, HttpResponse } from 'msw';
import { expect, test } from '@drinkit/test-starter/playwright';
import { CURRENT_USER_PATH } from './cellar-backend.ts';

// The app with a page that draws the map, since no page of the app has one yet
test.use({
  nuxt: {
    rootDir: fileURLToPath(new URL('../fixtures/region-map', import.meta.url)),
    build: true,
    env: { NITRO_SSL_CERT: '', NITRO_SSL_KEY: '' },
  },
});

test.beforeEach(({ fakeBackend }) => {
  fakeBackend.use(http.get(CURRENT_USER_PATH, () => new HttpResponse(null, { status: 401 })));
});

test('the region map draws under the policy of the app, every file of it from the app itself', async ({ page, goto, baseURL }) => {
  // Given
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));

  // When
  await goto('/region-map', { waitUntil: 'hydration' });

  // Then
  await expect(page.getByRole('button', { name: 'Pauillac, 3' })).toBeVisible();
  expect(requests.filter((url) => !url.startsWith('data:') && new URL(url).origin !== new URL(baseURL ?? '').origin)).toStrictEqual([]);
  await page.screenshot({ path: test.info().outputPath('region-map.png') });
});
