# Security Starter

A frontend [tech starter](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/1.engineering/2.architecture/6.tech-starters.md)
that secures every page of a Nuxt app, as the backend `security-starter` secures every endpoint: the security
headers of [`nuxt-security`](https://nuxt-security.vercel.app/) with a nonce per response, no cache, and the
backend's session as the pages see it. The app holds no session of its own: the starter reads the current user from
the backend, speaks its sign-in protocol, and opens each page to whom it declares.
[ADR 025](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/2.decisions/025-follow-the-backend-session-in-the-nuxt-app-and-declare-the-access-of-every-page.md)
records why. It is a Nuxt layer, published in the pnpm workspace as `@drinkit/security-starter`, on top of
`api-client-starter`.

## How it works

```mermaid
flowchart LR
  Nav["A navigation"] --> MW["auth.global<br/><small>reads the user once</small>"]
  MW -- "public, or allowed" --> Page
  MW -- "a visitor" --> SignIn["signInPage?redirect=…"]
  MW -- "a role missing" --> Other["forbiddenRedirects, or a 403"]
  MW -- "no answer from the backend" --> Down["a 503: auth.unavailable"]
  SignIn -- "useEmailCodeSignIn" --> Done["completeSignIn<br/><small>user read, drinkit:signed-in,<br/>return URL on this origin</small>"]
  SignIn -- "usePasskeys, from a button" --> Done
  Done --> Page
  Page -- "signOut, or a 401" --> Out["user forgotten, drinkit:signed-out,<br/>data of the pages cleared"]
```

A new way of signing in, such as Google, is a composable of its own, as the passkeys are, that ends with the shared step of
`app/complete-sign-in.ts`: the state, the middleware and the pages stay as they are.

The files that hold a rule of OWASP ASVS name it, and the
[security principles](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/3.reference/2.security/1.principles.md)
map every defense of the app to its requirement.

## Usage

```json
{
  "dependencies": {
    "@drinkit/security-starter": "workspace:*"
  }
}
```

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  extends: ['@drinkit/nuxt-starter', '@drinkit/security-starter', '@drinkit/api-client-starter'],
  apiClient: { /* …, */ csrfPath: '/api/auth/csrf' },
  auth: {
    currentUserPath: '/api/user/me',
    forbiddenRedirects: { ROLE_REGISTRATION_IN_PROGRESS: '/registration' },
  },
});
```

```ts
// app/auth.d.ts: the user the current user path answers, from the app's contract
import type { ConnectedUserInformation } from '#api';

declare module '@drinkit/security-starter/types' {
  interface AuthTypes {
    user: ConnectedUserInformation;
  }
}
```

```ts
// any page
definePageMeta({ auth: 'ROLE_USER' });

const { user, signedIn, hasRole, signOut } = useCurrentUser();
```

It gives:

- **`useCurrentUser()`**, from `./use-current-user`: `user`, `null` for a visitor, `signedIn`, `hasRole(role)`,
  `refresh()` once the backend changed the user, and `signOut()`. The user is read once per app, on the server for the
  first page, whose payload hands it to the browser.
- **`useEmailCodeSignIn()`**, from `./use-email-code-sign-in`: `requestCode(email)`, then
  `signIn({ email, code, rememberMe })`, which throws the `ProblemError` of a refused code.
- **`usePasskeys()`**, from `./use-passkeys`: `supported()`, false in a browser without WebAuthn or its JSON forms,
  where the app keeps to the code. `signIn()`, on a click, opens the browser's dialog of the passkeys of the site and
  signs in with the one picked, or with none when the user closes it. A refused passkey, such as one the user removed, throws the
  `ProblemError` of its 401 and is told unknown to the authenticator through the Signal API, where the browser has it.
  `create(label)`, on a click, creates a passkey of the signed-in user. The app lists them through an endpoint of its own
  API, and removes one with `DELETE /webauthn/register/{id}` through its client.
- **The access of a page**, `definePageMeta({ auth })`: `'public'`, `'signed-in'` or a role, typed by the app's
  roles. A page without it fails the type check, as the build lists it into `.nuxt/auth/pages-without-auth.ts`, and
  is treated as `'signed-in'` at run time. Write it as a literal: the build does not read a constant.
- **`safeRedirect(value)`**, from `./safe-redirect`: a return URL when it stays on the app's origin, `undefined`
  otherwise.
- **The hooks** `drinkit:signed-in` and `drinkit:signed-out` of `nuxt-starter`, called after a sign-in and a sign-out
  in the page, `drinkit:signed-out` once every state is back to its start, so that what a listener loads for the
  visitor stays. A session restored by the remember-me cookie, or opened by a redirect, calls neither: a listener also
  reads `useCurrentUser()` when it starts.
- **A 401 to a signed-in user**, an ended session, forgets them and sends them to sign in, back to the page after.
- **The headers**: a Content Security Policy with `strict-dynamic` and a nonce per response, `default-src` and
  `connect-src` on the app's origin, `script-src` and `style-src` on that origin and the nonce, with no `https:` nor
  `'unsafe-inline'`, `frame-ancestors 'none'` with `X-Frame-Options: DENY`, HSTS for a year,
  `X-Content-Type-Options` and the module's other defaults, and `Cache-Control: no-store` on every page. The rate
  limiter, XSS validator, request size limiter and CORS handler of `nuxt-security` are off: the backend rate limits,
  checks its input and the size of a body, the relay streams the body without holding it, and the app answers its
  own origin only. Its removal of `console` calls is off too: Vite ignores it. A `style` element that a script adds in
  the browser carries no nonce and is refused: the icons of `@nuxt/icon` are drawn in `svg` mode, and a component or
  library that injects its CSS, such as the ScrollArea of Reka UI, needs the nonce. A `style` attribute, which runs no
  script, is applied through `style-src-attr 'unsafe-inline'`: the server writes one on an `svg` icon and on the value
  of a Reka UI Select. A page rendered in the browser only, `ssr: false`, or prerendered has none.
  In development, `style-src` allows `'unsafe-inline'` instead of the nonce: Nuxt DevTools adds its styles without one.

## Configuration

| Key | Environment variable | Default | Effect |
|---|---|---|---|
| `auth.currentUserPath` | `NUXT_PUBLIC_AUTH_CURRENT_USER_PATH` | none, required once the app has a page | The path under the API that answers the current user, or 401 to a visitor |
| `auth.signInPage` | `NUXT_PUBLIC_AUTH_SIGN_IN_PAGE` | `/sign-in` | Where a visitor goes when a page asks to sign in |
| `auth.forbiddenRedirects` | none | `{}` | The page a signed-in user goes to, by a role they hold, when a page needs a role they lack, rather than a 403 |

The paths are written without the prefix of a locale: the starter adds the one of the page.

A backend that gives no answer to the read of the user within the `apiClient.serverRenderTimeout` of
`api-client-starter`, or a gateway in front of it that answers 502 or 504, shows the error page of a 503 whose problem
has the texts of `auth.unavailable.title` and `auth.unavailable.detail` of the
[catalog](../i18n-starter/README.md), in the language of the page. A refused page has the `auth.forbidden` text. A page
whose `auth` is not `public` has no language prefix, and shows in the language that `locale` of the current user
names, such as `fr`, when the app offers it. Each redirect stays in the current language: a visitor reading `/fr`
who opens `/cellars` signs in at `/fr/sign-in`. The sign-out clears the state of the pages but
keeps the locales of `@nuxtjs/i18n`.

The sign-in protocol is the backend `security-starter`'s, under the path of the API: `/api/auth/code`,
`/api/auth/code/sign-in` and `/api/auth/logout`, and Spring Security's `/webauthn/register/options`,
`/webauthn/register`, `/webauthn/authenticate/options` and `/login/webauthn` for the passkeys.

## Tests

`@drinkit/security-starter/testing` gives the UI tests of an app the protocol in memory, for the fake backend of
`test-starter`:

```ts
const auth = authBackendDouble({ apiPath: '/drinkit', currentUserPath: '/api/user/me', newUser: () => newAccount });
fakeBackend.use(...auth.handlers);
auth.lastCodeOf('camille@drinkit.dev');         // the code the user reads in their mailbox
auth.signedInAs(user);                          // the cookies of an open session, for context.addCookies
auth.userOf(request);                           // the user of a request, for the app's own handlers
auth.passkeysOf(request);                       // their passkeys, for the app's endpoint that lists them
```

The double knows a passkey by its id alone and checks no signature: the UI tests create and use one with Chromium's
virtual authenticator, through a CDP session, on `localhost`, since a browser refuses an IP address as relying party.

`authBackendContract` holds what the app relies on in that protocol. The tests of the starter run it on the double,
and it runs on the real backend with the code read in Mailpit, before a change of the protocol.

The headers are checked with `curl -sI` on a page of the built app, the pages and the sign-in by the UI tests of the
app.

## Sources

- [Application Security Verification Standard 5.0](https://github.com/OWASP/ASVS/tree/master/5.0/en), OWASP: cookies
  (V3.3.4), security headers (V3.4), redirects (V3.7.2), sessions (V7.2.1, V7.4.1), authorization (V8.2.1, V8.3.1),
  client-side data (V14.3.1)
- OWASP cheat sheets:
  [Unvalidated Redirects and Forwards](https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html),
  [Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html),
  [Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [Content Security Policy Level 3](https://www.w3.org/TR/CSP3/), W3C: nonces (2.3.1), `frame-ancestors` (6.4.2),
  `'strict-dynamic'` (8.2)
- [HTTP Strict Transport Security](https://www.rfc-editor.org/rfc/rfc6797#section-6.1), RFC 6797: the header (6.1)
- [Web Authentication Level 3](https://www.w3.org/TR/webauthn-3/), W3C: create (5.1.3), get (5.1.4), JSON options
  (5.1.8, 5.1.9), signal methods (5.1.10)
