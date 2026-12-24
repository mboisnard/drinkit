// Apart from the .vue, which the type-aware lint of a story cannot read

export interface DkRatingProps {
  /** Whose rating it is, such as My rating or Community */
  label: string;
  /** The rating as the app says it, such as 4.5 / 5, or N/A without a value */
  valueText: string;
  /** display: stars to read; input: five stars to pick the user's own rating by half points, through `v-model:value` */
  mode?: 'display' | 'input';
  /** md: the label above the stars; sm: the stars before the value, in a list, the label for a screen reader only */
  size?: 'sm' | 'md';
  /** In input, the name of each of the ten values from 0.5 to 5, such as 3.5 stars: needed there */
  valueLabels?: string[];
}
