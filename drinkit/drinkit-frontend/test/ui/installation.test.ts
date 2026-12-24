import { chromium } from '@playwright/test';
import type { Page } from '@playwright/test';
import { http, HttpResponse } from 'msw';
import { expect, expectAccessible, test } from '@drinkit/test-starter/playwright';
import { CURRENT_USER_PATH, cellarBackend, member } from './cellar-backend.ts';

const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';

async function startUrl(page: Page): Promise<string> {
  await page.goto('/');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  const manifest = await (await page.request.get(href ?? '')).json() as Record<'start_url', string>;

  return manifest.start_url;
}

// What Chromium dispatches once it judges the app installable, which a headless one never does
async function offerInstallation(page: Page): Promise<void> {
  await page.evaluate(() => {
    const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt: () => {
        document.documentElement.dataset.prompted = 'true';
      },
      userChoice: Promise.resolve({ outcome: 'accepted', platform: 'web' }),
    });
    window.dispatchEvent(event);
  });
}

test.describe('a visitor', () => {
  test.beforeEach(({ fakeBackend }) => {
    fakeBackend.use(http.get(CURRENT_USER_PATH, () => new HttpResponse(null, { status: 401 })));
  });

  test('can install the app', async ({ baseURL }) => {
    // Given
    // The headless shell of the other tests finds no error on any page, and a private window refuses every installation
    const browser = await chromium.launchPersistentContext('', { channel: 'chromium', baseURL });
    const page = await browser.newPage();
    await page.goto('/');

    // When
    const devTools = await browser.newCDPSession(page);
    const { installabilityErrors } = await devTools.send('Page.getInstallabilityErrors');

    // Then
    await browser.close();
    expect(installabilityErrors).toStrictEqual([]);
  });

  test('is asked to sign in by the installed app', async ({ page }) => {
    // When
    await page.goto(await startUrl(page));

    // Then
    await expect(page).toHaveURL('/sign-in?redirect=/cellars');
  });
});

test.describe('a member', () => {
  test.beforeEach(async ({ context, fakeBackend, baseURL }) => {
    await cellarBackend(fakeBackend).openSession(context, baseURL, member());
  });

  test('opens the installed app on their cellars', async ({ page }) => {
    // When
    await page.goto(await startUrl(page));

    // Then
    await expect(page.getByRole('heading', { level: 1, name: 'My cellars' })).toBeVisible();
  });

  test('installs the app from the menu, once the browser offers it', async ({ page, goto }) => {
    // Given
    await goto('/cellars', { waitUntil: 'hydration' });
    await offerInstallation(page);

    // When
    await page.getByRole('button', { name: 'Install the app' }).click();

    // Then
    await expect(page.locator('html')).toHaveAttribute('data-prompted', 'true');
    await expect(page.getByRole('button', { name: 'Install the app' })).toHaveCount(0);
  });

  test('sees no button in a browser that offers no installation', async ({ page, goto }) => {
    // When
    await goto('/cellars', { waitUntil: 'hydration' });

    // Then
    await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Install the app' })).toHaveCount(0);
  });

  test.describe('on an iPhone', () => {
    test.use({ userAgent: IPHONE, viewport: { width: 390, height: 700 } });

    test('reads how to install the app from the Share menu', async ({ page, goto }) => {
      // Given
      await goto('/cellars', { waitUntil: 'hydration' });
      await page.getByRole('button', { name: 'Open menu' }).click();

      // When
      await page.getByRole('dialog').getByRole('button', { name: 'Install the app' }).click();

      // Then
      const steps = page.getByRole('dialog', { name: 'Install the app' });
      await expect(steps.getByRole('listitem')).toHaveCount(3);
      await expect(steps.getByText('Add to Home Screen')).toBeVisible();
      await expectAccessible(page);
    });
  });

  test.describe('in the Safari of a Mac or an iPad, which send the same user agent', () => {
    test.use({ userAgent: MAC });

    for (const { device, touchPoints, buttons } of [
      { device: 'a Mac', touchPoints: 0, buttons: 0 },
      { device: 'an iPad', touchPoints: 5, buttons: 1 },
    ]) {
      test(`${device} shows ${String(buttons)} button to install the app`, async ({ page, goto }) => {
        // Given
        await page.addInitScript((maxTouchPoints) => {
          Object.defineProperty(navigator, 'maxTouchPoints', { value: maxTouchPoints });
        }, touchPoints);

        // When
        await goto('/cellars', { waitUntil: 'hydration' });

        // Then
        await expect(page.getByRole('button', { name: 'Install the app' })).toHaveCount(buttons);
      });
    }
  });
});
