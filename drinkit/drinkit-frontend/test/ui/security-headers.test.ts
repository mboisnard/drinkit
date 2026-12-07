import { expect, test } from '@drinkit/test-starter/playwright';
import { cellarBackend, member } from './cellar-backend.ts';

function directivesOf(policy: string | undefined): Map<string, string> {
  return new Map((policy ?? '').split(';').map((directive) => {
    const [name = '', ...sources] = directive.trim().split(/\s+/);

    return [name, sources.join(' ')];
  }));
}

test('no page, not even one of the app, may show a page in a frame', async ({ request }) => {
  // When
  const page = await request.get('/');

  // Then
  expect(directivesOf(page.headers()['content-security-policy']).get('frame-ancestors')).toBe('\'none\'');
  expect(page.headers()['x-frame-options']).toBe('DENY');
});

test('a page reaches by default only its own origin', async ({ request }) => {
  // When
  const page = await request.get('/');

  // Then
  const policy = directivesOf(page.headers()['content-security-policy']);
  expect(policy.get('default-src')).toBe('\'self\'');
  expect(policy.get('connect-src')).toBe('\'self\'');
});

test('a page runs only the scripts its response signs', async ({ request }) => {
  // When
  const page = await request.get('/');

  // Then
  expect(directivesOf(page.headers()['content-security-policy']).get('script-src'))
    .toMatch(/^'self' 'strict-dynamic' 'nonce-[^']+'$/);
});

test('a page applies only its own styles and those its response signs', async ({ request }) => {
  // When
  const page = await request.get('/');

  // Then
  expect(directivesOf(page.headers()['content-security-policy']).get('style-src')).toMatch(/^'self' 'nonce-[^']+'$/);
});

test('a page applies the style attributes its server writes, which can run no script', async ({ page, goto, context, fakeBackend, baseURL }) => {
  // Given
  await cellarBackend(fakeBackend).openSession(context, baseURL, member());
  await page.addInitScript(() => {
    const violations: string[] = [];
    Object.assign(window, { violations });
    document.addEventListener('securitypolicyviolation', (event) => violations.push(event.violatedDirective));
  });

  // When
  await goto('/cellars', { waitUntil: 'hydration' });

  // Then
  expect(await page.evaluate(() => Reflect.get(window, 'violations') as string[])).toStrictEqual([]);
});
