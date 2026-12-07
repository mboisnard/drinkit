// Apart from the .vue, which the type-aware lint of a story cannot read
import type { ScaleKind } from '../../config/scales.ts';
import type { DrinkFamily } from '../../config/vocabulary.ts';

export interface DkScaleProps {
  /** The scale the value sits on, whose steps come from `config/scales` */
  kind: ScaleKind;
  /** The value in the unit of the scale: without it, no segment is filled */
  value?: number;
  /** What the scale measures, such as Dosage */
  label: string;
  /** The value as the app says it, its step and its figure, such as Extra brut, 2 g/L, or N/A without a value */
  valueText: string;
  /** The family whose color fills the gauge, the primary color without it */
  family?: DrinkFamily;
  /** md: the label above a gauge across its width; sm: a short gauge before the value, in a list */
  size?: 'sm' | 'md';
}
