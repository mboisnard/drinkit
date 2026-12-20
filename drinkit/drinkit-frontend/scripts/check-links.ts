import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { http, HttpResponse } from 'msw';
import { startFakeBackend } from '@drinkit/test-starter/fake-backend';

// The pages a visitor reaches, prerendered for the link checker of seo-starter against a backend that knows no one
const backend = await startFakeBackend(http.all('*', () => HttpResponse.json(
  { title: 'Unauthorized', status: 401 },
  { status: 401, headers: { 'content-type': 'application/problem+json' } },
)));

try {
  const build = spawn('nuxt', ['build'], {
    stdio: 'inherit',
    env: {
      ...process.env,
      NUXT_SEO_LINK_CHECK: 'true',
      NUXT_API_CLIENT_BACKEND_URL: backend.url,
      // The prerender starts the server, which refuses a local origin
      NUXT_PUBLIC_I18N_BASE_URL: 'https://drinkit.test',
    },
  });
  const [code] = await once(build, 'exit') as [number | null];
  process.exitCode = code ?? 1;
} finally {
  await backend.close();
}
