// Apart from the .vue, which the type-aware lint of a story cannot read
import type { DrinkFamily, DrinkType } from '../../config/vocabulary.ts';

export interface DkDrinkHeaderProps {
  /** The family of the drink, which tints the hero and its glass */
  family: DrinkFamily;
  /** Its type, whose mark the glass takes */
  type?: DrinkType;
  /** The name of the drink, the only heading of its page, such as Pontet-Canet 2016 */
  label: string;
  /** Who made it, such as Château Pontet-Canet */
  producer?: string;
  /** The name of the button that leaves the page, such as Back to the cellar */
  backLabel: string;
  /** The bar it shrinks to as the page scrolls, which keeps the name and the actions */
  collapsed?: boolean;
  /** Its skeleton, while the drink loads */
  loading?: boolean;
}
