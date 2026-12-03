import { inject, provide } from 'vue';
import type { InjectionKey } from 'vue';

export type Density = 'regular' | 'compact';

const DENSITY: InjectionKey<Density> = Symbol('density');

/** Sets how close the Dk components below this one sit: regular on a phone, compact in a dense desktop list */
export function provideDensity(density: Density): void {
  provide(DENSITY, density);
}

/** The density a page above set, regular when none did */
export function useDensity(): Density {
  return inject(DENSITY, 'regular');
}
