// Apart from the .vue, which the type-aware lint of a story cannot read
import type { DrinkFamily, DrinkType } from '../../config/vocabulary.ts';

export interface DkTypeGlyphProps {
  /** The family of the drink, which tints the tile and the liquid */
  family: DrinkFamily;
  /** Its type, whose mark the glass takes: the glass of the family without it */
  type?: DrinkType;
  /** 36, 52 or 64 px */
  size?: 'sm' | 'md' | 'lg';
  /** Its name, when no text beside it says the drink: without it, the glyph is decorative */
  label?: string;
}
