// Apart from the .vue, which the type-aware lint of a story cannot read

export interface DkPriceProps {
  /** What one bottle is worth today: without it, the quote reads N/A and shows no gap */
  quote?: number;
  /** An earlier quote of the same kind, which the gap compares with: without it, no gap. Never the price paid */
  previousQuote?: number;
  /** The kind of reading the quote is, such as Average asking price, taxes included: absent without a quote */
  quoteBasis?: string;
  /** The words of the price paid, such as Paid */
  paidLabel: string;
  /** The price paid as the app says it, such as 118 € */
  paidText: string;
  /** The words of the quote, such as Quote */
  quoteLabel: string;
  /** The quote as the app says it, such as 214 €, or N/A without a quote */
  quoteText: string;
  /** The gap since `previousQuote` as the app says it, with its sign, such as +6 %: beside the quote, with its arrow */
  gapText?: string;
}
