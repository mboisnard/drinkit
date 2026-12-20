import { fileURLToPath } from 'node:url';
import type { APIRequestContext } from '@playwright/test';
import { http, HttpResponse } from 'msw';
import { expect, test } from '@drinkit/test-starter/playwright';
import { CURRENT_USER_PATH, cellarBackend, member } from './cellar-backend.ts';

// The app as production runs it, the one environment search engines may index
test.use({
  nuxt: {
    rootDir: fileURLToPath(new URL('../..', import.meta.url)),
    build: true,
    env: { NITRO_SSL_CERT: '', NITRO_SSL_KEY: '', NUXT_SITE_INDEXABLE: 'true' },
  },
});

function locationsIn(xml: string): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, location]) => location ?? '');
}

async function textOf(request: APIRequestContext, url: string): Promise<string> {
  return (await request.get(new URL(url, 'https://drinkit.test').pathname)).text();
}

test.describe('a visitor', () => {
  test.beforeEach(({ fakeBackend }) => {
    fakeBackend.use(http.get(CURRENT_USER_PATH, () => new HttpResponse(null, { status: 401 })));
  });

  test('robots.txt and the sitemap name the origin the app is served from', async ({ request }) => {
    // When
    const robots = await textOf(request, '/robots.txt');
    const sitemaps = locationsIn(await textOf(request, '/sitemap_index.xml'));

    // Then
    expect(robots).toContain('Sitemap: https://drinkit.test/sitemap_index.xml');
    expect(sitemaps.map((sitemap) => new URL(sitemap).origin)).toStrictEqual(['https://drinkit.test', 'https://drinkit.test']);
  });

  test('the sitemap lists the home page in each language, and no other page', async ({ request }) => {
    // When
    const sitemaps = locationsIn(await textOf(request, '/sitemap_index.xml'));
    const pages = (await Promise.all(sitemaps.map(async (sitemap) => locationsIn(await textOf(request, sitemap)))))
      .flat()
      .map((page) => new URL(page).pathname);

    // Then
    expect(pages.sort()).toStrictEqual(['/', '/fr']);
  });

  test('the home page has a title, a description and its canonical URL', async ({ page, goto }) => {
    // When
    await goto('/', { waitUntil: 'hydration' });

    // Then
    await expect(page).toHaveTitle('DrinkIt');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.+/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://drinkit.test');
  });

  test('the home page describes the site, its publisher and the app in structured data', async ({ request }) => {
    // When
    const html = await textOf(request, '/');

    // Then
    const [, json] = /<script[^>]*type="application\/ld\+json"[^>]*>([^<]+)<\/script>/.exec(html) ?? [];
    const graph = (JSON.parse(json ?? '') as { '@graph': Array<{ '@type': string | string[] }> })['@graph'];
    expect(graph.flatMap((node) => node['@type'])).toEqual(expect.arrayContaining(['WebSite', 'Organization', 'WebApplication']));
  });
});

test('the markdown copy of a page that needs an account sends a visitor to sign in', async ({ request, fakeBackend }) => {
  // Given
  cellarBackend(fakeBackend);

  // When
  const markdown = await request.get('/cellars.md');

  // Then
  expect(new URL(markdown.url()).pathname).toBe('/sign-in.md');
});

test.describe('a member', () => {
  test.beforeEach(async ({ context, fakeBackend, baseURL }) => {
    await cellarBackend(fakeBackend).openSession(context, baseURL, member());
  });

  test('a page that needs an account asks search engines not to index it', async ({ goto }) => {
    // When
    const cellars = await goto('/cellars', { waitUntil: 'hydration' });

    // Then
    expect(cellars?.headers()['x-robots-tag']).toContain('noindex');
  });

  // nuxt-ai-ready serves a markdown copy of every page, which carries what the member sees
  test('the markdown copy of a page that needs an account stays out of every cache and every index', async ({ context }) => {
    // When
    const markdown = await context.request.get('/cellars.md');

    // Then
    expect(markdown.headers()).toMatchObject({
      'cache-control': expect.stringContaining('no-store'),
      'x-robots-tag': expect.stringContaining('noindex'),
    });
  });
});
