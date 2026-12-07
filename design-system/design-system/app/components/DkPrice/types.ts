// Apart from the .vue, which the type-aware lint of a story cannot read

export interface DkPriceProps {
  /** What one bottle cost */
  paid: number;
  /** What one bottle is worth today: without it, the quote reads N/A and shows no gap */
  quote?: number;
  /** The words of the price paid, such as Paid */
  paidLabel: string;
  /** The price paid as the app says it, such as 118 € */
  paidText: string;
  /** The words of the quote, such as Quote */
  quoteLabel: string;
  /** The quote as the app says it, such as 214 €, or N/A without a quote */
  quoteText: string;
  /** The gap as the app says it, with its sign, such as +81 %: shown beside the quote, with the arrow of its way */
  gapText?: string;
}
