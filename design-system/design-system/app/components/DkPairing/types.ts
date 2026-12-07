// Apart from the .vue, which the type-aware lint of a story cannot read
import type { FoodGroup, PairingStrength } from '../../config/taste.ts';
import type { DrinkFamily, DrinkType } from '../../config/vocabulary.ts';

export interface PairingItem {
  /** The key of the dish or of the bottle */
  id: string;
  /** Its name */
  label: string;
  /** The page that tells more about it */
  to: string;
  /** How clearly it goes with the subject, drawn in three segments */
  strength: PairingStrength;
  /** The word of that strength, such as Clear: the segments never say it alone */
  strengthLabel: string;
  /** For a dish, its group, whose pictogram it takes */
  food?: FoodGroup;
  /** For a bottle, its family, and its type when known, drawn by its glyph */
  family?: DrinkFamily;
  type?: DrinkType;
  /** A line under its name, such as In your cellar, 3 bottles */
  description?: string;
}

export interface DkPairingProps {
  /** The dishes that go with a bottle, or the bottles that go with a dish, in the order the app gives */
  items: PairingItem[];
  /** What the list holds, such as Goes with */
  label: string;
  /** Ghost rows while the pairings load */
  loading?: boolean;
}
