import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const PACKAGE = new URL('../../', import.meta.url);

/** Builds dist/ before the tests read it, so that a bare vitest run finds it too */
export function buildTokens(): void {
  execFileSync(fileURLToPath(new URL('node_modules/.bin/tz', PACKAGE)), ['build', '--quiet'], { cwd: PACKAGE });
}

export { buildTokens as setup };
