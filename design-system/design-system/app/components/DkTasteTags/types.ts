// Apart from the .vue, which the type-aware lint of a story cannot read
import type { AromaGroup, FoodGroup } from '../../config/taste.ts';

export interface TasteTag {
  /** The key the app stores, such as blackcurrant */
  value: string;
  /** Its word, as the app names it */
  label: string;
  /** Its group, whose pictogram it takes: an aroma group, or a food group for a dish */
  group?: AromaGroup | FoodGroup;
  /** Noted by the user: drawn tonal, with a check */
  mine?: boolean;
}

export interface DkTasteTagsProps {
  /** Aromas or dishes, which picks the pictograms of their groups */
  kind: 'aroma' | 'food';
  /** The tags, the dominant ones first */
  items: TasteTag[];
  /** What the tags are, such as Aromas: the name of the list or of the picker, and the title of the drawer */
  label: string;
  /** display shows the dominant tags; picker lets the user choose some, in v-model */
  mode?: 'display' | 'picker';
  /** How many tags display shows before the button that opens them all */
  max?: number;
  /** The words of that button, such as +4 · See all: needed when there are more tags than max */
  moreLabel?: string;
  /** Ghost chips while the tags load */
  loading?: boolean;
}
