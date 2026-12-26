# Security Starter

A [tech starter](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/1.engineering/2.architecture/6.tech-starters.md)
that secures a Spring MVC application serving a single-page front end: sign-in with a code sent by email or with a
passkey, sign-out, remember-me, a session kept in PostgreSQL, CSRF, the security headers and the access rules of the endpoints. Every
endpoint is refused until the application gives it a rule. The
[security principles](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/3.reference/2.security/1.principles.md)
explain the choices behind the defaults.

```mermaid
flowchart LR
    Browser --> Chain["Filter chain and routes of the starter<br/>code request and sign-in, CSRF, headers, EndpointRules"]
    Chain --> Controller[Controller of the application]
    Controller --> Api["CurrentUser, SessionData, Sessions"]
    Chain -->|finds or registers the user| Port[UserAccounts adapter of the application]
    Chain -->|hands the code| Sender[SignInCodeSender adapter of the application]
    Chain --> DB[(PostgreSQL, drinkit_security)]
    Api --> DB
```

## How it works

A sign-in takes two calls. The first draws a code and hands it to the application, the second trades it for a
session:

```mermaid
sequenceDiagram
    participant Front as Front end
    participant Starter as Security starter
    participant Sender as SignInCodeSender
    participant Accounts as UserAccounts
    Front->>Starter: POST /api/auth/code {email}
    Starter->>Starter: six random digits, kept as a SHA-256 hash,<br/>in place of any earlier code of the email
    Starter->>Sender: send(email, code)
    Starter-->>Front: 204, whatever the email
    Front->>Starter: POST /api/auth/code/sign-in {email, code, rememberMe}
    Starter->>Starter: accept the code once, within its validity and its tries
    Starter->>Accounts: findByLogin(email)
    opt no account
        Starter->>Accounts: register(email)
    end
    Accounts-->>Starter: UserAccount, or null to refuse
    Starter->>Accounts: signedIn(id), in the request
    Starter-->>Front: 204, a new session id and a new XSRF token, or the same 401 for every refusal
```

A request then passes the URL rule, then the `@PreAuthorize` of the controller method when it has one:

```mermaid
flowchart LR
    Request --> Url{"URL rule of EndpointRules"}
    Url -- "no rule, or refused" --> Refused["401 when anonymous, 403 when signed in"]
    Url -- allowed --> Method{"@PreAuthorize"}
    Method -- refused --> Refused
    Method -- "allowed, or no annotation" --> Controller
```

## Passkeys

A signed-in user adds passkeys to their account, then signs in with one in place of a code, lists them and removes
them. The starter takes Spring Security's passkey support as it is: its URLs, its tables and its checks of the W3C
WebAuthn specification.

A passkey is a key pair. The server keeps the public key. The authenticator keeps the private key: a phone, a laptop,
a security key or a password manager that syncs it. It uses the key only once it has verified the user with a
fingerprint, a face or a PIN, which the specification calls user verification. The browser ties each passkey to the
domain of the site, the relying party id or rp id, and adds the origin of the page to what the authenticator signs.
A phishing site can then neither use a passkey nor relay its answer.

Spring keeps a user entity per account: its name is the account id, and its random user handle is what a passkey
stores in place of any account id. A signed-in user creates a passkey:

```mermaid
sequenceDiagram
    actor User
    participant Auth as Authenticator
    participant Browser
    participant App as Nuxt app
    participant Starter as Security starter
    participant DB as PostgreSQL
    User->>App: add a passkey
    App->>Starter: POST /webauthn/register/options
    Starter->>DB: user entity of the account, with a random user handle, created once
    Starter-->>App: rp id, user handle and login, challenge, passkeys already there
    Note over Starter: the session keeps these WebAuthn options until the answer
    App->>Browser: navigator.credentials.create(options)
    Browser->>Auth: new key pair for the rp id and the user handle
    Auth->>User: fingerprint, face or PIN
    Auth-->>Browser: public key, signed over the origin and the challenge
    Browser-->>App: the new credential
    App->>Starter: POST /webauthn/register {credential, label}
    Starter->>Starter: check the challenge, the origin, the rp id and the verified user
    Starter->>DB: public key, signature counter and label in user_credentials
    Starter-->>App: 200
```

Then signs in with it, without typing anything:

```mermaid
sequenceDiagram
    actor User
    participant Auth as Authenticator
    participant Browser
    participant App as Nuxt app
    participant Starter as Security starter
    participant DB as PostgreSQL
    User->>App: sign in with a passkey
    App->>Starter: POST /webauthn/authenticate/options
    Starter-->>App: challenge and rp id, no passkey named
    Note over Starter: the session keeps these WebAuthn options until the answer
    App->>Browser: navigator.credentials.get(options)
    User->>Browser: picks a passkey in the browser's dialog
    Browser->>Auth: sign the challenge for the rp id
    Auth->>User: fingerprint, face or PIN
    Auth-->>Browser: signature and user handle
    Browser-->>App: the signed credential
    App->>Starter: POST /login/webauthn
    Starter->>DB: the passkey and its user entity
    Starter->>Starter: check the signature, the challenge, the origin, the rp id, the verified user and the counter
    Note over Starter: a counter that goes back reveals a cloned key
    Starter->>DB: new counter and last use
    Starter-->>App: 200, a new session id and XSRF token, as after a code
```

`Passkeys.ofCurrentUser()` lists the passkeys of the user, for the application to expose in its own API, and
`DELETE /webauthn/register/{id}` removes one of them. No `Passkeys` bean exists while passkeys are off.
What the starter adds to Spring, and why:

| What | Why |
|---|---|
| jOOQ repositories in place of Spring's JDBC ones, same columns and encodings | The tables live in `drinkit_security`, which Spring's SQL does not name |
| A `Webauthn4JRelyingPartyOperations` bean, whose options name the user by login and require user verification | The starter names a user by account id, which a passkey manager would show. Without verification, a passkey is only something the user has |
| A `UserDetailsService` that loads by account id, given to the chain only | Spring requires one, and the name of a user entity is the account id. As a bean, it would let other sign-ins load users by id |
| The session strategy, context repository and handlers of the starter on Spring's sign-in filter | A passkey sign-in renews the session id and XSRF token and calls `UserAccounts.signedIn`, as the other sign-ins do |
| Deserializers for the options in the JSON session | Spring keeps the options in the session but writes them only for the browser, as it expects Java serialization |
| The rules of the passkey URLs in the chain | The chain refuses any URL without a rule |
| `Passkeys`, which lists the passkeys of the signed-in user | Spring lists them only in an HTML page, turned off. The application decides whether its API lists them |
| A log line when a passkey is added or removed | Spring logs neither |
| `RefusedPasskeyFilter`, which answers 400 to a passkey refused at creation | Spring's registration filter lets the verification error out, which the server answers 500 |

Where the starter departs from the defaults:

- **User verification is required**, where the specification prefers it. Phones and laptops always verify, only a
  security key without PIN is refused.
- **Spring's filters answer with a bare status**: 400 for creation options asked by a visitor, 401 for a refused
  sign-in, 403 for the passkey of another user. A passkey refused at creation, such as one from another origin, is
  answered 400 too.
- **The sign-in page opens a session** for its visitor, which keeps the challenge until the sign-in. Nothing limits
  these sessions per IP address yet, so a script could fill the session table until they expire.

## Usage

A module declares the starter in its build file:

```kotlin
dependencies {
    implementation(project(":security-starter"))
}
```

The application implements two ports, declares its access rules as `EndpointRules`, and gives the `Clock` the
starter reads the time from. The starter calls the ports directly, in the request, from its routes and filters and
outside any use case, so the adapters open their own transactions. It never reaches the application through a Spring
event.

`UserAccounts` gives the accounts. A disabled or deleted account is not found, its login is what a passkey manager
shows, and roles are full authority names such as `ROLE_USER`. `register` gives the account of an email that a code has just proven, when `findByLogin` found
none: a new account, or one the application brings back. Null refuses the sign-in. `signedIn` runs in the request of
each sign-in, by code, remembered or `CurrentUser.signIn`, such as to keep the account's language for the session.

```kotlin
@Component
internal class DomainUserAccounts(
    private val users: Users,
    private val createNewUser: CreateNewUser,
    private val reactivateUser: ReactivateUser,
) : UserAccounts {
    @Transactional(readOnly = true)
    override fun findByLogin(login: String): UserAccount? = …

    @Transactional(readOnly = true)
    override fun findById(id: String): UserAccount? = users.findEnabledBy(UserId(id))?.toAccount()

    @Transactional
    override fun register(login: String): UserAccount? {
        val email = Email(login)
        return users.findDeletedBy(email)?.let(::reactivate) ?: create(email)
    }
}
```

`SignInCodeSender` sends the code. The starter calls it before it answers, so queue the email, and never log the
code:

```kotlin
@Component
internal class SignInCodeEmails(private val notificationSender: NotificationSender) : SignInCodeSender {
    override fun send(login: String, code: String) = notificationSender.queue(…)
}

@Bean
fun drinkitEndpoints() = endpointRules {
    authorize("/api/registration/**", authenticated)
    authorize("/api/**", hasRole("USER"))
}
```

A controller reads and changes the connected user:

```kotlin
currentUser.get()                   // the connected user, or a 401 for an anonymous caller
currentUser.signIn(userId)          // a user proven another way, with a new session id
currentUser.refresh()               // after the user's roles changed
currentVisitor.id()                 // the VisitorId of the browser behind the request, signed in or not
currentVisitor.ipAddress()          // its IpAddress, read through the proxies of server.request.header.forwarded.strategy
currentVisitor.ipAddress().host()   // what one host holds: the IPv4 address, or its whole IPv6 /64 network
sessions.revokeAll(userId)          // signs another user out everywhere
accountErasure.erase(userId)        // the same, and forgets their passkeys, once their account is deleted
sessionData.getOrPut(PREFERENCES) { preferencesOf(currentUser.get().id) }   // computed once per session
```

- **Endpoints**: the starter serves `POST /api/auth/code`, which takes `{email}`, `POST /api/auth/code/sign-in`,
  which takes `{email, code, rememberMe}`, `POST /api/auth/logout` and `GET /api/auth/csrf`. The email is trimmed
  and lower-cased. With a database, it serves the passkey URLs of [Passkeys](#passkeys).
  [Calling the API](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/3.reference/2.security/2.calling-the-api.md)
  shows how a front end or Postman uses them.
- **Health**: with Spring Boot Actuator, anyone reads `/actuator/health`, even under a rule of the application that
  keeps the actuator to admins. The rule comes first among the `EndpointRules`: one of the application ordered
  `Ordered.HIGHEST_PRECEDENCE` too may come before it, so the application changes it by declaring a bean named
  `healthAccessRules`. The other actuator endpoints follow the rules of the application.
- **Session data**: the first write of `SessionData` opens the session, even for a visitor who has not signed in,
  and the sign-in keeps what it holds. A read or a removal opens none.
- **Visitor**: each request gets its visitor, a `VisitorId` of `identifier-starter` that a `visitor` cookie keeps for 30 days after the last
  visit, also logged as `visitor.id`. A visitor is a browser, not a person: two people on one browser share it.
- **Requests without CSRF token**: `endpointRules(csrfFree = listOf(matcher)) { … }` frees from the token a request
  that changes no state on the server, next to its access rule. A matcher is built by
  `PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.POST, "/api/public/evaluate")`. Fetch Metadata still refuses it cross-site.
- **Logs**: each log of a signed-in user's request carries `user.id`, as the
  [logging page](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/1.engineering/4.build-and-data/3.logging.md)
  says. Each 401, 403 and 429 goes to Spring MVC's `handlerExceptionResolver`, and so does the 400 of a path the
  firewall rejects: with the observability starter, it answers a problem detail carrying the `traceId` of the request.
- **Limits**: past a limit of the code requests per email or per IP address, or of the code tries per IP address,
  the endpoints answer 429 with `Retry-After`, and a limited code request sends no email. The
  [rate limit starter](https://github.com/mboisnard/drinkit/blob/master/tech-starters/backend/rate-limit-starter/README.md)
  counts them, and an IPv6 address counts by its network of 64 bits. Without its `RateLimiter`, as with
  `starters.rate-limit.enabled=false`, nothing limits the codes but their wrong tries per email.
- **Tables**: the [updater](https://github.com/mboisnard/drinkit/blob/master/deployment/updater/README.md) creates
  the `drinkit_security` tables of the sessions, the remember-me tokens, the sign-in codes and the passkeys. The sign-in
  by code needs PostgreSQL through jOOQ, for its codes and for the counts of its limits. Without a jOOQ `DSLContext`,
  passkeys are offered only when the application gives Spring's `PublicKeyCredentialUserEntityRepository` and
  `UserCredentialRepository`.
- **Choices**: ADRs [011](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/2.decisions/011-sign-in-without-a-password.md),
  [012](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/2.decisions/012-keep-sessions-in-postgresql.md),
  [013](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/2.decisions/013-remember-me-with-a-rotating-hashed-token.md)
  and [014](https://github.com/mboisnard/drinkit/blob/master/docs/content/en/2.decisions/014-protect-against-csrf-with-a-cookie-token-and-fetch-metadata.md)
  record the choices of the sign-in, the sessions, the remember-me and the CSRF protection.

## Configuration

| Property | Default | Environment variable |
|---|---|---|
| `starters.security.enabled` | `true`, `false` registers no sign-in, current user nor sessions | `STARTERS_SECURITY_ENABLED` |
| `starters.security.max-body-size` | `64KB`, a larger request body gets a 413; a `multipart` request has the limits of `spring.servlet.multipart` instead | `STARTERS_SECURITY_MAXBODYSIZE` |
| `starters.security.session.idle-timeout` | `30m` | `STARTERS_SECURITY_SESSION_IDLETIMEOUT` |
| `starters.security.session.absolute-timeout` | `8h` | `STARTERS_SECURITY_SESSION_ABSOLUTETIMEOUT` |
| `starters.security.remember-me.validity` | `30d` after the sign-in | `STARTERS_SECURITY_REMEMBERME_VALIDITY` |
| `starters.security.code.validity` | `10m` | `STARTERS_SECURITY_CODE_VALIDITY` |
| `starters.security.code.max-attempts` | `3` wrong tries per email in each window, at least `1` | `STARTERS_SECURITY_CODE_MAXATTEMPTS` |
| `starters.security.code.attempts-window` | `1h` | `STARTERS_SECURITY_CODE_ATTEMPTSWINDOW` |
| `starters.security.code.max-email-length` | `320`, the longest email the application takes | `STARTERS_SECURITY_CODE_MAXEMAILLENGTH` |
| `starters.security.cookie.prefix` | `__Host-`, empty over plain http | `STARTERS_SECURITY_COOKIE_PREFIX` |
| `starters.security.cookie.secure` | `true`, `false` over plain http | `STARTERS_SECURITY_COOKIE_SECURE` |
| `starters.security.visitor.validity` | `30d` after the last visit | `STARTERS_SECURITY_VISITOR_VALIDITY` |
| `starters.security.passkey.enabled` | `true`: the application starts only with `rp-id` and `allowed-origins`; `false` offers no passkey and needs neither | `STARTERS_SECURITY_PASSKEY_ENABLED` |
| `starters.security.passkey.rp-id` | none, required with passkeys: the domain of the site, such as `drinkit.app` | `STARTERS_SECURITY_PASSKEY_RPID` |
| `starters.security.passkey.rp-name` | the rp id | `STARTERS_SECURITY_PASSKEY_RPNAME` |
| `starters.security.passkey.allowed-origins` | none, required with passkeys: the origins of the pages, such as `https://drinkit.app` | `STARTERS_SECURITY_PASSKEY_ALLOWEDORIGINS` |

## Tests

From `testFixtures(project(":security-starter"))`:

- `connectedAs(ConnectedUser(id, setOf("ROLE_USER")))` signs a MockMvc request in, with its CSRF token.
- `InMemoryUserAccounts` is the double of `UserAccounts`, and `UserAccountsTestContract` the contract its adapter
  runs. Its `register` creates an account with `ROLE_REGISTRATION_IN_PROGRESS`, unless the login was given to
  `refuseRegistrationOf`.
- `InMemoryCurrentUser(accounts)` is the double of `CurrentUser`, for a test outside a request: nobody is signed in
  until `signIn(userId)` signs in an account of `accounts`.
- `InMemoryCurrentVisitor(visitorId, ipAddress)` is the double of `CurrentVisitor`, for a test outside a request, and
  `CurrentVisitorTestContract` the contract both run.
- `SpySignInCodeSender` keeps the last code sent to each login, for the test to sign in with, and `failFor(login)`
  makes the sending throw, as an unreachable mail server would. `SignInCodeSenderTestContract` is the contract the
  application's sender runs.
- A test without PostgreSQL that signs in with passkeys gives the starter Spring's
  `MapPublicKeyCredentialUserEntityRepository` and `MapUserCredentialRepository`. One with a database and no use for
  passkeys sets `starters.security.passkey.enabled=false`, or gives the relying party.
- A test that needs the limits without PostgreSQL gives the starter a `RateLimiter`, such as
  `inMemoryRateLimiter(clock)` from `testFixtures(project(":rate-limit-starter"))`.
- `EndpointRulesCoverage(rules, apiPackage).unruledEndpoints()` lists the operations of the API contract that no rule
  matches, without starting the application. It applies the rules that the other tech starters of the classpath bring,
  such as the stream of `sse-starter`. Rules given by bean name replace the starter's rule of that name, and
  `properties`, such as `starters.sse.enabled=false`, are those the application runs with. It finds a starter's
  rule in an auto-configuration of `AutoConfiguration.imports` whose `@ConditionalOnClass` names `EndpointRules` by
  class.

```kotlin
val accounts = InMemoryUserAccounts(UserAccount("ada-id", "ada@drinkit.test", setOf("ROLE_USER")))
accounts.refuseRegistrationOf("blocked@drinkit.test")        // its sign-in gets the 401 of a refusal
val code = signInCodeSender.lastCodeOf("ada@drinkit.test")   // once POST /api/auth/code asked for it
```

## Limits

- Google and Apple, the other sign-ins of ADR 011, come later.
- A passkey sign-in remembers no login: the session ends with its timeouts, after which the next sign-in is one
  gesture again.
- The starter refuses to start with `cookie.secure` set to `false` and a prefix left: a browser drops a `__Host-`
  cookie that is not `Secure`.

## Sources

- [Application Security Verification Standard 5.0](https://github.com/OWASP/ASVS/tree/master/5.0/en), OWASP:
  deserialization (V1.5), input validation (V2.2), cookies (V3.3), security headers (V3.4), origin separation (V3.5),
  authentication (V6.3), one-time codes (V6.5, V6.6), sessions (V7.2 to V7.4), authorization (V8.2, V8.3), random
  values (V11.5), client-side data (V14.3), atomic check and use (V15.4.2), logs and errors (V16)
- OWASP cheat sheets:
  [Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html),
  [CSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html),
  [Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html),
  [Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html),
  [HTTP Headers](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html),
  [Deserialization](https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html),
  [Input Validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html),
  [Logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
- [Logging Vocabulary Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html),
  OWASP: `authn_login_success`, `authn_login_fail`, `authn_token_created`, `authn_token_revoked`, `authn_token_reuse`,
  `authz_fail`
- [Cookies: HTTP State Management Mechanism](https://datatracker.ietf.org/doc/draft-ietf-httpbis-rfc6265bis/), IETF
  draft 22 of RFC 6265bis: HttpOnly (4.1.2.6), SameSite (4.1.2.7), the `__Host-` prefix (4.1.3.2)
- [HTTP Strict Transport Security](https://www.rfc-editor.org/rfc/rfc6797#section-6.1), RFC 6797: the header (6.1)
- [Content Security Policy Level 3](https://www.w3.org/TR/CSP3/#frame-ancestors), W3C: `frame-ancestors` (6.4.2)
- [Referrer Policy](https://www.w3.org/TR/referrer-policy/), W3C: `strict-origin-when-cross-origin` (3.7)
- [Fetch Metadata Request Headers](https://www.w3.org/TR/fetch-metadata/#sec-fetch-site-header), W3C: `Sec-Fetch-Site`
  (2.3)
- [Clear Site Data](https://www.w3.org/TR/clear-site-data/#header), W3C: the header (3.1)
- [Cross-origin opener policies](https://html.spec.whatwg.org/multipage/browsers.html#cross-origin-opener-policies),
  WHATWG HTML (7.1.3), and
  [Cross-Origin-Resource-Policy](https://fetch.spec.whatwg.org/#cross-origin-resource-policy-header), WHATWG Fetch
  (3.7)
- [Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457#section-3.1), RFC 9457: members (3.1)
- [IP Version 6 Addressing Architecture](https://www.rfc-editor.org/rfc/rfc4291#section-2.5.1), RFC 4291: 64-bit
  interface identifiers (2.5.1)
- [Web Authentication Level 3](https://www.w3.org/TR/webauthn-3/), W3C: registration (7.1), assertion (7.2), user
  handle (14.6.1), signature counter (6.1.1)
- [Passkeys](https://docs.spring.io/spring-security/reference/servlet/authentication/passkeys.html), Spring Security
- [Passkeys developer resources](https://passkeys.dev/), FIDO Alliance and W3C
- [Digital Identity Guidelines, Authentication](https://pages.nist.gov/800-63-4/sp800-63b.html), NIST SP 800-63B-4:
  phishing resistance (3.2.5) and syncable authenticators (Appendix B)
