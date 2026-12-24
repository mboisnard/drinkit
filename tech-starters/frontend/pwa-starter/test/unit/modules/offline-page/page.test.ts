import { expect, test } from 'vitest';
import { offlinePageOf } from '../../../../modules/offline-page/page.ts';

const ENGLISH = { title: 'You are offline', description: 'Check your connection.', retry: 'Try again' };

test('a name or a text that holds a markup character shows as written', () => {
  // When
  const page = offlinePageOf('Wine & <Co>', { en: { ...ENGLISH, title: 'No <network>' } }, 'en');

  // Then
  expect(page).toContain('<title>No &lt;network> · Wine &amp; &lt;Co></title>');
  expect(page).toContain('<h1>No &lt;network></h1>');
});

test('without a script, the page shows the default language alone', () => {
  // When
  const page = offlinePageOf('DrinkIt', { fr: { ...ENGLISH, title: 'Vous êtes hors ligne' }, en: ENGLISH }, 'en');

  // Then
  expect(page).toContain('<html lang="en">');
  expect(page.match(/<main lang="\w+"(?: hidden)?/g)).toStrictEqual(['<main lang="fr" hidden', '<main lang="en"']);
});
