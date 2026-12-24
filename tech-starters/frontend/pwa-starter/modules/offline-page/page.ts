import { createHash } from 'node:crypto';

/** What the page says in one language. */
export interface OfflineTexts {
  title: string;
  description: string;
  retry: string;
}

// Its colors are those of the browser, light or dark: no stylesheet of the app is there without network
const STYLE = `
:root { color-scheme: light dark; font-family: system-ui, sans-serif; }
body { display: grid; min-height: 100dvh; margin: 0; place-items: center; text-align: center; }
main { padding: 2rem; }
a { display: inline-block; margin-top: 1rem; padding: 0.75rem 1.5rem; border: 1px solid; border-radius: 0.5rem; color: inherit; text-decoration: none; }
`;

// The server cannot choose the language: the worker shows the page at any address, to anyone
const SCRIPT = `
const pages = [...document.querySelectorAll('main')];
const languages = navigator.languages.map((language) => language.split('-')[0]);
const page = languages.map((language) => pages.find(({ lang }) => lang === language)).find(Boolean);
if (page) {
  pages.forEach((other) => { other.hidden = other !== page; });
  document.documentElement.lang = page.lang;
  document.title = page.dataset.title;
}
`;

/**
 * The page a browser shows without network, whole in one file. It holds every language, and shows the first one of the
 * browser that the app speaks, or else the default one.
 *
 * W3C CSP3: 2.3.1 (hash). OWASP: ASVS 5.0 V3.4.3
 */
export function offlinePageOf(appName: string, texts: Record<string, OfflineTexts>, defaultLanguage: string): string {
  const policy = `default-src 'none'; script-src '${hashOf(SCRIPT)}'; style-src '${hashOf(STYLE)}'`;
  const pages = Object.entries(texts).map(([language, { title, description, retry }]) => {
    const hidden = language === defaultLanguage ? '' : ' hidden';

    return `<main lang="${language}"${hidden} data-title="${escaped(titleOf(title, appName))}">
<h1>${escaped(title)}</h1>
<p>${escaped(description)}</p>
<a href="">${escaped(retry)}</a>
</main>`;
  });

  return `<!DOCTYPE html>
<html lang="${defaultLanguage}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escaped(titleOf(texts[defaultLanguage]?.title ?? '', appName))}</title>
<style>${STYLE}</style>
</head>
<body>
${pages.join('\n')}
<script>${SCRIPT}</script>
</body>
</html>
`;
}

function titleOf(title: string, appName: string): string {
  return `${title} · ${appName}`;
}

function escaped(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
}

function hashOf(source: string): string {
  return `sha256-${createHash('sha256').update(source).digest('base64')}`;
}
