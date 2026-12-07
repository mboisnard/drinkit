// Apart from the .vue, which the type-aware lint of a story cannot read
import type { DrinkingWindow } from '../../config/vocabulary.ts';

export interface DkDrinkingWindowProps {
  /** The years to drink the bottle in */
  window: DrinkingWindow;
  /** The year marked, the current one in the app: the timeline stretches to it when it falls outside */
  year: number;
  /** The first year of the timeline, such as the vintage: the year before the window opens without it */
  since?: number;
  /** The word of the phase of `year`, which the app names from its key */
  phaseLabel: string;
  /** The timeline in a sentence, each phase with its years: the text alternative of the image */
  label: string;
}
