import { assertType, it } from 'vitest';
import type { DkQuickReadProps, QuickReadAnswer } from '../../app/components/DkQuickRead/types.ts';

const ANSWER: QuickReadAnswer = { label: 'When', headline: 'Ready to open' };

// eslint-disable-next-line vitest/expect-expect -- the proof is the type check, which an unused @ts-expect-error fails
it('takes three answers, never a fourth', () => {
  assertType<DkQuickReadProps['answers']>({ what: ANSWER, forYou: ANSWER, when: ANSWER });

  // @ts-expect-error -- a fourth answer has no place
  assertType<DkQuickReadProps['answers']>({ what: ANSWER, forYou: ANSWER, when: ANSWER, why: ANSWER });
});
