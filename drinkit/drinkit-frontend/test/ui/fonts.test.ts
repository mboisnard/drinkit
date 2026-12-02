import { http, HttpResponse } from 'msw';
import { expect, test } from '@drinkit/test-starter/playwright';
import { CURRENT_USER_PATH } from './cellar-backend.ts';

test.beforeEach(({ fakeBackend }) => {
  fakeBackend.use(http.get(CURRENT_USER_PATH, () => new HttpResponse(null, { status: 401 })));
});

test('every font of a page comes from the app itself', async ({ page, goto, baseURL }) => {
  // Given
  const fonts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'font') {
      fonts.push(request.url());
    }
  });

  // When
  await goto('/', { waitUntil: 'hydration' });
  await page.evaluate(() => document.fonts.ready);

  // Then
  expect(fonts).not.toHaveLength(0);
  expect(fonts.filter((url) => new URL(url).origin !== new URL(baseURL ?? '').origin)).toStrictEqual([]);
});

test('the text of a page renders in Geist', async ({ page, goto }) => {
  // When
  await goto('/', { waitUntil: 'hydration' });

  // Then
  await expect(page.locator('body')).toHaveCSS('font-family', /^Geist,/);
  expect(await page.evaluate(() => document.fonts.load('16px Geist'))).not.toHaveLength(0);
});

test('a code renders in Geist Mono', async ({ page, goto }) => {
  // Given
  await goto('/', { waitUntil: 'hydration' });

  // When
  const code = await page.evaluate(() => getComputedStyle(document.body.appendChild(document.createElement('code'))).fontFamily);

  // Then
  expect(code).toMatch(/^"Geist Mono",/);
  expect(await page.evaluate(() => document.fonts.load('16px "Geist Mono"'))).not.toHaveLength(0);
});

test('the text does not move when Geist replaces its fallback', async ({ page, goto }) => {
  // Given
  const fontsHeld = Promise.withResolvers();
  await page.route('**/_nuxt/fonts/**', async (route) => {
    await fontsHeld.promise;
    await route.continue();
  });
  // The page loads while its fonts are held, so its text is first laid out in the fallback
  await goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate((text) => {
    const paragraph = document.createElement('p');
    paragraph.style.width = '30rem';
    paragraph.textContent = text;
    const marker = document.createElement('div');
    marker.dataset.testid = 'below-the-text';
    document.body.prepend(paragraph, marker);
  }, PARAGRAPH.repeat(6));
  const below = page.getByTestId('below-the-text');
  const before = await below.boundingBox();

  // When
  fontsHeld.resolve(undefined);
  await page.evaluate(() => document.fonts.ready);

  // Then
  expect(await page.evaluate(() => document.fonts.check('16px Geist'))).toBe(true);
  expect(await below.boundingBox()).toStrictEqual(before);
});

const PARAGRAPH = 'Every bottle, every moment, shared. Your cellar remembers each vintage, the price you paid, '
  + 'where it sleeps and when it will be at its best. ';
