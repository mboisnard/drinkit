import { useNuxtApp } from '#app';
import { afterEach, expect, it } from 'vitest';
import { useDesignSystemLabels } from '~/composables/useDesignSystemLabels';

function statusLabels(): string[] {
  const labels = useDesignSystemLabels();
  return [
    ...(['keep', 'drink', 'peak', 'drink-soon', 'past-window'] as const).map(labels.drinkingWindowPhase),
    ...(['sealed', 'opened', 'finished'] as const).map(labels.bottleState),
  ];
}

afterEach(() => {
  useNuxtApp().$i18n.locale.value = 'en';
});

it('give each status of a bottle its word in English and in French', async () => {
  // Given
  const { $i18n } = useNuxtApp();
  const english = statusLabels();
  await $i18n.loadLocaleMessages('fr');
  $i18n.locale.value = 'fr';

  // When
  const french = statusLabels();

  // Then
  expect({ english, french }).toStrictEqual({
    english: ['Keep', 'Ready to drink', 'At its peak', 'Drink soon', 'To taste', 'Sealed', 'Opened', 'Finished'],
    french: ['En garde', 'À boire', 'À son apogée', 'À boire vite', 'À goûter', 'Scellée', 'Ouverte', 'Terminée'],
  });
});
