// Apart from the .vue, which the type-aware lint of a story cannot read
import type { DrinkFamily, DrinkingWindowPhase, DrinkType } from '../../config/vocabulary.ts';

export interface DkDrinkCardProps {
  /** The name of the drink, with its vintage when it has one */
  label: string;
  /** One line under the name: its appellation and type, or the characteristic of its type, such as Extra brut, 2 g/L */
  description?: string;
  /** The family of the drink, which tints its tile */
  family: DrinkFamily;
  /** Its type, whose mark the tile takes */
  type?: DrinkType;
  /** Where it stands in its drinking window, and the word the app gives that phase: none for a drink with no window */
  status?: { phase: DrinkingWindowPhase; label: string };
  /** The page of the drink: the whole card is one link */
  to?: string;
  /** list: a row of a list; grid: a card of a grid */
  layout?: 'list' | 'grid';
  /** A skeleton of the same layout while the drink loads */
  loading?: boolean;
}
