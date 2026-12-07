// Apart from the .vue, which the type-aware lint of a story cannot read
import type { DrinkFamily } from '../../config/vocabulary.ts';

export interface TasteBarsRow {
  /** The word of the low end, such as Light, or of the axis of an intensity, such as Peated */
  start: string;
  /** The word of the high end, such as Full-bodied: without it, the row is an intensity out of 100 */
  end?: string;
  /** Where the bottle sits, out of 100 */
  value: number;
  /** Where the taste of the user sits, out of 100 */
  mine?: number;
  /** Where the middle half of the community sits, out of 100 */
  community?: { from: number; to: number };
  /** The row in words, its text alternative, such as Full-bodied, 82 out of 100; you, 70 */
  valueText: string;
}

export interface DkTasteBarsProps {
  /** The sentence that compares the bottle to the taste of the user: without it, only the skeleton of a load renders */
  summary: string;
  /** A row per axis of taste: none when too few people reviewed it, the summary then says so */
  rows: TasteBarsRow[];
  /** The family of the drink, which tints the bottle and the intensities */
  family: DrinkFamily;
  /** The words of the three marks: the circle of the bottle, the diamond of the user and the band of the community */
  legend?: { bottle: string; mine: string; community: string };
  /** Three skeleton lines while the profile loads */
  loading?: boolean;
}
