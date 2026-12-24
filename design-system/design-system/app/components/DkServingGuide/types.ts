// Apart from the .vue, which the type-aware lint of a story cannot read
import type { DrinkFamily, DrinkType } from '../../config/vocabulary.ts';

export interface DkServingGuideProps {
  /** The family of the drink, which tints the range and the liquid of the glass and sets the bounds of the gauge */
  family: DrinkFamily;
  /** The serving temperature in °C: without it, the bottle has no advice and no range is drawn */
  temperature?: { min: number; max: number };
  /** What the gauge measures, such as Serving temperature */
  label: string;
  /** The temperature as the app says it, such as 16 to 18 °C, or that the bottle has no advice */
  temperatureText: string;
  /** The glass to serve it in, drawn by the icon of this type */
  glass?: DrinkType;
  /** The name of the glass, such as Bordeaux glass */
  glassLabel?: string;
  /** The air it needs, such as Decant for 1 hour */
  decantLabel?: string;
}
