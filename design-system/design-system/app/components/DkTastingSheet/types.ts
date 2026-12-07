// Apart from the .vue, which the type-aware lint of a story cannot read
import type { Reaction } from '../../config/vocabulary.ts';
import type { TasteTag } from '../DkTasteTags/types.ts';

/** What the user noted, every field optional */
export interface TastingNotes {
  aromas: string[];
  reaction?: Reaction;
  /** Out of 5 */
  rating?: number;
}

export interface DkTastingSheetProps {
  /** The aromas to pick from, those of the bottle first */
  aromas: TasteTag[];
  /** The legends of the aromas, the reaction and the rating, and the words of the button that sends the notes */
  labels: { aromas: string; reaction: string; rating: string; submit: string };
  /** The word of each reaction */
  reactionLabels: Record<Reaction, string>;
  /** The rating as the app says it, such as 4 / 5, or N/A before one is picked */
  ratingText: string;
  /** The name of each star from 1 to 5, such as 1 star */
  starLabels: string[];
  /** A ghost form while a draft loads */
  loading?: boolean;
}
