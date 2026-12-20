import { http, HttpResponse } from 'msw';
import { expect, test } from '@drinkit/test-starter/playwright';
import { CURRENT_USER_PATH } from './cellar-backend.ts';

// The settings of the other tests: an environment nobody declared as production
test.beforeEach(({ fakeBackend }) => {
  fakeBackend.use(http.get(CURRENT_USER_PATH, () => new HttpResponse(null, { status: 401 })));
});

test('outside production, robots.txt forbids every page to every crawler', async ({ request }) => {
  // When
  const robots = await request.get('/robots.txt');

  // Then
  expect(await robots.text()).toMatch(/^User-agent: \*\nDisallow: \/$/m);
});

test('outside production, even a public page asks search engines not to index it', async ({ request }) => {
  // When
  const home = await request.get('/');

  // Then
  expect(home.headers()['x-robots-tag']).toContain('noindex');
});
