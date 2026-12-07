// Apart from the .vue, which the type-aware lint of a story cannot read

export interface QuickReadAnswer {
  /** The question it answers, read before the answer, such as What it is */
  label: string;
  /** The answer in one short sentence */
  headline: string;
  /** One line that backs it up */
  description?: string;
}

export interface DkQuickReadProps {
  /** What it is, whether it suits the user, and when to open it: three answers, never a fourth. Without any rating
   * of the user yet, `forYou` is left out */
  answers: { what: QuickReadAnswer; forYou?: QuickReadAnswer; when: QuickReadAnswer };
  /** Three skeleton lines while the answers load */
  loading?: boolean;
}
