// Apart from the .vue, which the type-aware lint of a story cannot read

export interface DkUnlockHintProps {
  /** How many more cocktails the bottle makes possible: under 1, the hint renders nothing */
  count: number;
  /** The sentence, such as This bottle unlocks 4 cocktails */
  label: string;
  /** A few of their names, as the app lists them */
  description?: string;
}
