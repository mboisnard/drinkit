import { http, HttpResponse } from 'msw';
import { expect, expectAccessible, test } from '@drinkit/test-starter/playwright';
import { cellarBackend } from './cellar-backend.ts';
import type { User } from './cellar-backend.ts';

function admin(): User {
  return { firstname: 'Camille', roles: ['ROLE_USER', 'ROLE_ADMIN'] };
}

const TASKS = [
  {
    name: 'clean-up-forgotten-files',
    description: 'Deletes the files never kept',
    schedule: '0 0 5 * * *',
    nextRunAt: '2026-12-17T10:05:00Z',
    runningOn: null,
    consecutiveFailures: 2,
    runs: [
      {
        instance: 'backend-2',
        startedAt: '2026-12-17T10:00:00Z',
        succeeded: false,
        error: 'java.io.UncheckedIOException',
      },
    ],
  },
  {
    name: 'erase-deleted-users',
    description: 'Erases the accounts deleted more than 30 days ago',
    schedule: '0 0 4 * * *',
    nextRunAt: '2026-12-18T04:00:00Z',
    runningOn: 'backend-1',
    consecutiveFailures: 0,
    runs: [],
  },
];

test.describe('on the Scheduled tasks page', () => {
  test.beforeEach(({ fakeBackend }) => {
    fakeBackend.use(http.get('/drinkit/admin/scheduled-tasks', () => HttpResponse.json(TASKS)));
  });

  test('an admin sees each task, its schedule, its next run and its last runs', async ({ page, goto, context, fakeBackend, baseURL }) => {
    // Given
    await cellarBackend(fakeBackend).openSession(context, baseURL, admin());

    // When
    await goto('/admin/scheduled-tasks', { waitUntil: 'hydration' });

    // Then
    const files = page.getByRole('article').filter({ hasText: 'clean-up-forgotten-files' });
    await expect(files).toContainText('2 failures in a row');
    await expect(files).toContainText('Schedule: 0 0 5 * * *');
    await expect(files).toContainText('17 Dec 2026, 10:00 UTC on backend-2');
    await expect(files).toContainText('java.io.UncheckedIOException');
    const erasure = page.getByRole('article').filter({ hasText: 'erase-deleted-users' });
    await expect(erasure).toContainText('Schedule: 0 0 4 * * *');
    await expect(erasure).toContainText('Running on backend-1');
    await expect(erasure).toContainText('Never run yet.');
  });

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`the page is accessible in ${colorScheme}`, async ({ page, goto, context, fakeBackend, baseURL }) => {
      // Given
      await page.emulateMedia({ colorScheme });
      await cellarBackend(fakeBackend).openSession(context, baseURL, admin());

      // When
      await goto('/admin/scheduled-tasks', { waitUntil: 'hydration' });

      // Then
      await expectAccessible(page);
    });
  }
});
