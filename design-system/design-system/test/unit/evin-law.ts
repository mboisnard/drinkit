// shortcut: a cautious list of the words the Evin law forbids about alcohol, until the lawyer review of #778
const FORBIDDEN = [
  'meilleur', 'parfait', 'irrésistible', 'idéal', 'idéaux', 'se détendre', 'détente', 'boire plus',
  'best', 'perfect', 'irresistible', 'ideal', 'relax', 'drink more',
];
// From the start of a word, in any of its forms: parfaite, ideally
const WORDS = new RegExp(`(?<!\\p{L})(?:${FORBIDDEN.join('|')})\\p{L}*`, 'giu');

/** Lists each word of the texts, by where it stands, that the Evin law forbids in a text about alcohol */
export function evinLawProblems(texts: Record<string, string>): string[] {
  return Object.entries(texts).flatMap(([where, text]) => [...text.matchAll(WORDS)].map(([word]) => `${where}: ${word}`));
}
