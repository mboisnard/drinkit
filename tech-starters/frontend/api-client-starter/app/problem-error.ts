import { H3Error } from 'h3';
import type { ProblemDetail } from '@drinkit/nuxt-starter/problem-detail';

/**
 * A call the backend refused, with the problem it sent: Nuxt's error page reads its status and `data`. An `H3Error`,
 * since a server render replaces any other error a page throws with a bare 500.
 */
export class ProblemError extends H3Error<ProblemDetail> {
  override readonly name = 'ProblemError';
  readonly status: number;
  readonly statusText: string;
  override readonly data: ProblemDetail;

  constructor(response: { status: number; statusText: string }, problem: ProblemDetail) {
    super(problem.title ?? response.statusText);
    this.status = response.status;
    this.statusText = response.statusText;
    this.statusCode = response.status;
    this.statusMessage = response.statusText;
    this.data = problem;
  }
}
