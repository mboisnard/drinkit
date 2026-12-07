// Apart from the .vue, which the type-aware lint of a story cannot read

export interface RecipeStep {
  /** What to do, in a sentence */
  text: string;
  /** How long it takes, as the app writes it, such as 30 s */
  duration?: string;
}

export interface DkRecipeStepsProps {
  /** The steps, in their order */
  steps: RecipeStep[];
  /** What the steps make, such as Method: the name of the list */
  label: string;
  /** list shows every step; guided one at a time, its step in v-model:step from 0 */
  mode?: 'list' | 'guided';
  /** In guided mode, the words of the buttons that move between the steps, and of the last one */
  previousLabel?: string;
  nextLabel?: string;
  doneLabel?: string;
  /** Ghost steps while they load */
  loading?: boolean;
}
