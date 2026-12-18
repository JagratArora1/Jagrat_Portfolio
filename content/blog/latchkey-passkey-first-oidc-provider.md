---
title: latchkey: a passkey-first OpenID Connect provider, built from the specs
description: How I built latchkey, an OAuth 2.1 and OpenID Connect provider with no passwords, and the security decisions behind its tokens, signing keys and deployment.
date: 2026-12-16
topic: Security
---
Most apps treat sign-in as a black box. Clerk and better-auth turn it into a few lines of configuration, and two of my own apps use them. Inside the box is a lot of protocol work: matching redirect URIs exactly, checking PKCE, rotating refresh tokens and noticing when a stolen one comes back, rolling signing keys over without breaking anyone's tokens. latchkey, a personal project of mine, is an OAuth 2.1 and OpenID Connect provider that does that work in the open, in TypeScript, with no passwords anywhere. You can try it through a small example app at [latchkey-demo.vercel.app](https://latchkey-demo.vercel.app): create an account with an email address and a passkey, and the app's protected page shows the claims of the ID token it verified. The provider is at [latchkey.jagratarora.com](https://latchkey.jagratarora.com/.well-known/openid-configuration).

<figure>
<video controls preload="metadata" playsinline poster="/videos/latchkey-demo.jpg" src="/videos/latchkey-demo.mp4"></video>
<figcaption>A three-minute demo with sound, recorded by a script against a local copy of latchkey, the example app and the admin console: passkey sign-up, consent, sign-in, refresh-token reuse caught and shown in the audit log, and the evidence. The voice is a local text-to-speech voice reading the captions.</figcaption>
</figure>

This post covers the design, the security decisions and what I learned. The D-numbers refer to the project's decision log, which records each choice with the alternatives.

## What it is

The provider is a Hono app on Node 24, with Postgres through Drizzle, jose for JWTs and keys, and SimpleWebAuthn for passkeys. Its sign-in, consent and account pages are rendered on the server, their only script is a small passkey bundle, and the Content Security Policy allows no inline code. Around it sit an admin console in React 19, a relying-party SDK that uses only Web Crypto and `fetch`, and the Next.js example app the demo runs on.

I wrote the protocol code myself instead of wrapping a library like oidc-provider, because that work was the point (D-008). Test names cite the section they enforce, for example "fails a wrong code_verifier with invalid_grant and burns the code (RFC 7636 4.6)".

## No passwords

latchkey has no password field anywhere (D-011). Passwords bring phishing, credential stuffing and breach replay; passkeys are bound to the site they were made for, so a look-alike domain can't use one. Sign-in uses discoverable credentials with user verification required, which lets the browser offer the passkey in the email field's autofill. A few details matter more than they look:

- **Challenges are spent before they are checked.** latchkey makes its own 32-byte challenges, stores only their hash for five minutes and binds each to a `__Host-` cookie in the browser that asked. One conditional `UPDATE` spends the challenge before the WebAuthn library sees the response, so a replayed assertion always fails (D-031).
- **No credential list.** Looking up a user's passkeys by email would tell anyone which addresses have accounts. Sign-in asks for any passkey for this site, and the passkey's user handle says whose it is.
- **Sign-up proves the email first.** Every sign-up and email sign-in sends exactly one email and gives the same answer whether or not an account exists; tests compare the answers byte for byte (D-041). Timing is not equalized yet.

Someone who loses every device still needs a way in, so the fallback is a six-digit email code (ten minutes, five attempts, stored as an HMAC) or a magic link that signs in only the browser that asked for it. That makes the mailbox a root of trust, so a user with TOTP enrolled needs it, or a recovery code, on top of the email. ID tokens say which path was used: `amr` is `["swk", "mfa"]` or `["hwk", "mfa"]` for a passkey and `["mca", "otp"]` for email, so a relying party that needs phishing resistance can insist on a passkey (D-032, D-043).

## Authorization code with PKCE, and nothing else

latchkey supports one response type, `code`, and one PKCE method, S256. PKCE is required for every client by default; a confidential client may skip it only if it sends `openid` and a `nonce`, as RFC 9700 allows, and a public client never can (D-018). The discovery document says so explicitly, including fields whose defaults would advertise something forbidden (RFC 8414's default `grant_types_supported` includes `implicit`). From the live server:

```json
"response_types_supported": ["code"],
"response_modes_supported": ["query"],
"grant_types_supported": ["authorization_code", "refresh_token", "client_credentials"],
"code_challenge_methods_supported": ["S256"],
"authorization_response_iss_parameter_supported": true,
"request_uri_parameter_supported": false
```

The authorization endpoint takes the strictest reading of each spec that real clients still satisfy (D-036). `redirect_uri` is required and compared as an exact string, except for the port of a public client's loopback redirect (RFC 8252). Until the client and redirect URI are trusted, an error renders a page and never redirects. Every response carries `iss` (RFC 9207), so a client that talks to two providers can't be tricked into sending one provider's code to the other. A `code_verifier` for a code issued without a challenge is refused, which stops a PKCE downgrade. Codes are 256 random bits, stored as SHA-256 hashes and valid for 60 seconds; redeeming one twice revokes every token issued from it.

The validator is a pure function that returns a result instead of throwing. When it shipped, it had 279 table-driven tests between it, redirect URI matching and the response URLs, and fast-check property tests now assert that it never throws and never accepts a forbidden request.

## Refresh tokens: rotation, reuse detection and a lock

Refresh tokens are opaque 256-bit strings, stored hashed and issued only for `offline_access`. Every use rotates the token, and every token belongs to a family: the authorization code that started it and everything rotated from it. If an already-rotated token comes back, two parties hold it and latchkey can't tell which is the thief, so it revokes the whole family, newest token and access tokens included, and writes `refresh.reuse_detected` to the audit log (RFC 9700 section 4.14.2). There is no grace period (D-039), because a grace window is also a replay window; a client that loses a refresh response signs the user in again.

The rotation is one conditional `UPDATE`, so of two concurrent refreshes with the same token exactly one gets the row:

```ts
const [current] = await tx
  .update(refreshTokens)
  .set({ rotatedAt: now })
  .where(
    and(
      eq(refreshTokens.tokenHash, tokenHash),
      eq(refreshTokens.clientId, client.id),
      isNull(refreshTokens.rotatedAt),
      isNull(refreshTokens.revokedAt),
      gt(refreshTokens.expiresAt, now),
      gt(refreshTokens.absoluteExpiresAt, now),
    ),
  )
  .returning();
```

The subtle part was revocation racing a rotation. Under Postgres's default isolation level, READ COMMITTED, an `UPDATE` does not see rows another transaction commits after the statement started, so a revocation could miss the token a concurrent rotation is about to insert. Both paths therefore take a transaction-scoped advisory lock on the family first (`pg_advisory_xact_lock` over a hash of its id). Whichever comes second waits, then sees everything.

## Signing keys: encrypted at rest, rotated by the server

ID tokens are signed with RS256 by default, which OpenID Connect requires to be available, and access tokens (RFC 9068 `at+jwt`) with ES256. Each `kid` is the key's RFC 7638 thumbprint. Each private key is sealed with AES-256-GCM under a 32-byte key-encryption key (KEK), with a random 96-bit nonce and the `kid` as additional authenticated data:

```
version (1 byte) || nonce (12 bytes) || ciphertext || tag (16 bytes)
```

Binding the ciphertext to the `kid` means someone who can write to the table can't move key A's ciphertext into key B's row: opening it under the wrong `kid` fails authentication. Before a key signs, its thumbprint must equal its `kid`, and a key the KEK can't open fails closed.

Rotation is a pure function, `planRotation(now, keys)`. A new key appears in the JWKS one day before it signs, so relying parties' caches already hold it; it signs for 90 days and stays published for seven days after it retires. There is no cron job (D-029). Each instance caches the keys for 60 seconds, and when the cache refreshes and something is due, it applies the change in one transaction under a Postgres advisory lock, planning again inside the lock so concurrent instances rotate once. A fresh deployment creates its keys on the first request, and one that was down catches up by itself. The weak spot is the KEK: there is no KEK rotation yet, and replacing it discards every sealed key and TOTP secret.

## Serverless: everything lives in Postgres

latchkey runs as one Vercel function with Neon Postgres. Instances share no memory and can stop at any time, which rules out the usual shortcuts:

- **Rate limits** are a sliding-window counter in a Postgres table, one upsert per hit, keyed by an HMAC so the table holds no addresses, and cleaned up by later hits instead of a timer. The OAuth endpoints and the admin API count each request per client address before looking up any client, session or token (D-042, D-046, D-053). The limits are first values that load tests should tune.
- **Challenges, sessions, codes and pending authorization requests** are rows. A request that needs a sign-in is parked for 15 minutes, bound to the browser and resumed by the server, so nothing the browser sends decides where a code goes.
- **CSRF tokens need no storage:** an HMAC over the browser's pre-auth cookie under a key derived from the KEK, so every instance computes the same token.
- **Absolute URLs come from configuration,** because inside the function the request URL is `http://`. That is one reason I didn't use `hono/csrf`: it compares the Origin with the request URL, and it skips JSON bodies, which is what the passkey endpoints send (D-033).

Tests don't need Docker either: integration tests drive the real HTTP app through `app.request()` against PGlite, Postgres compiled to WebAssembly, in memory with the migrations applied. Its limit is a single connection: a parallel test shows exactly one of several refreshes with the same token succeeding, but two connections interleaving can only be reproduced on real Postgres, which is still to do.

## Consent, and a console that signs in like everyone else

Third-party clients get a consent page once per client and set of scopes (D-048); first-party clients, such as the admin console, never ask. A new scope or `prompt=consent` shows it again; under `prompt=none`, a request that would ask gets `consent_required`. Scopes latchkey doesn't know are shown by name only, so a client can't make one look harmless by describing it. Removing an app under "Connected apps" revokes the consent and every token family the user holds with that client, in one transaction.

One browser detail shaped the page. Chrome applies the CSP `form-action` directive to the redirect that follows a form POST, so with `form-action 'self'` the user's own "Allow" would be blocked on its way back to the client. Instead of a wildcard, the consent page's response adds the one origin of that request's registered redirect URI, and a Playwright test checks that Allow and Deny reach the client with no CSP violation (D-038).

The admin console at [console.jagratarora.com](https://console.jagratarora.com) is a public OIDC client of latchkey like any other app: authorization code with PKCE, no secret, tokens in memory only (D-020). Its token must carry `latchkey:admin`, a scope only first-party clients may register and that the token service strips from any token issued to a non-admin. The admin API also reads the user's role from the database on every request, so a demoted admin loses access at the next call, not when the token expires. The first admin comes from a CLI that prints a one-time enrollment link (256 bits, stored hashed, valid for 30 minutes) to register a passkey, since there is no password to set (D-047).

## An audit log the application can't rewrite

Every authentication event and admin change writes an audit row, and the table is append-only in the database, not just in code:

```sql
CREATE TRIGGER "audit_events_no_update_delete"
  BEFORE UPDATE OR DELETE ON "audit_events"
  FOR EACH STATEMENT EXECUTE FUNCTION "audit_events_reject_change"();
```

It is a statement-level trigger on purpose: a row-level trigger doesn't fire for an `UPDATE` or `DELETE` that matches no rows, so a test against an empty table would pass while nothing was enforced. A second trigger blocks `TRUNCATE` (D-028). It isn't airtight yet: the application's database role owns the table and could drop the triggers, so the threat model marks it partial until that role is restricted.

## The threat model and the RFC 9700 checklist

Two documents hold the security case. Each row names the file and function that enforce a rule and the exact title of the test that shows it, or says why there is none.

- **A STRIDE threat model** of 150 threats across every component and data flow: 111 mitigated, 9 partial, 20 accepted with the reason written down, and 10 open (three of them were the consent and account-page work, in progress when it was written).
- **An RFC 9700 checklist** of all 71 recommendations in the OAuth 2.0 Security Best Current Practice: 49 met, 9 partial, 4 not met and 9 that don't apply. Three of the unmet items are sender-constrained tokens and asymmetric client authentication, which are stretch goals; the fourth is a choice, since nothing may frame latchkey.

Writing them, and the security review that followed, found gaps that I then fixed (D-053, D-054). Several endpoints, `/authorize` among them, had no per-address limit; now one address can park at most 60 authorization requests a minute, about 4,500 live rows at worst. Confidential clients can no longer register `http` redirect URIs in production, and a production database URL must ask for TLS. One gap is still open: latchkey doesn't detect a reused PKCE challenge or nonce, which RFC 9700 encourages.

## Conformance

Unit tests show that latchkey does what I read in the specs. The OpenID Foundation's conformance suite checks that reading from the outside. I ran three of its plans (suite version 5.3.5) in Docker on my own machine against the live issuer on 18 December 2026, with a Playwright script signing in through the real pages with a virtual passkey. This is a self-run, not a certification:

| Plan | Modules | Pass | Warning | Fail | Skipped | Review |
| --- | --- | --- | --- | --- | --- | --- |
| Basic OP | 35 | 21 | 5 | 1 | 4 | 4 |
| Config OP | 1 | 1 | 0 | 0 | 0 | 0 |
| RP-initiated logout | 11 | 3 | 0 | 0 | 0 | 8 |

The one failure is a choice, not a bug. The module sends an authorization request with neither PKCE nor a nonce and expects it to succeed. A latchkey client must use PKCE unless it opts out, and a client that opts out must send a nonce instead, because something has to stop an injected authorization code (RFC 9700 section 2.1.1). I kept the rule and recorded why (D-056). The warnings are deliberate too: the email address sits in the ID token on purpose, latchkey stores a name but not the other thirteen profile claims, and it issues no `acr` claim. "Review" modules pass once a person checks the screenshot the suite takes of an error or signed-out page; I checked them, but nobody from the OpenID Foundation has. Address and phone scopes and unsigned request objects aren't supported, so those modules were skipped. The exported logs, redacted, are in the repository with the steps to reproduce the run.

## Performance

CI runs autocannon against the built server and a PostgreSQL 18.6 container on a GitHub-hosted runner: 2 vCPUs (AMD EPYC 9V45), 7.75 GiB, Node 24.22.1, 10 connections, 30 seconds per run after a warm-up. These are from one recorded run:

| Endpoint | Maximum load | At a fixed rate |
| --- | --- | --- |
| Discovery | 14,349 req/s | 500 req/s: p99 4 ms |
| JWKS | 15,385 req/s | 500 req/s: p99 12 ms |
| Token (`client_credentials`) | 639 req/s | 100 req/s: p99 20 ms |

There were no errors and no non-2xx answers. Each token request checks the client secret, inserts a token row, signs a JWT and writes an audit record. The benchmark raises the `/token` rate limit, because all its load comes from one address, but the limiter still runs and still writes its counters. These numbers are for one instance next to its database. On Vercel, every database call also pays the round trip to Neon.

The same CI pipeline runs the races that matter more than throughput on that real Postgres: 50 parallel refreshes of one refresh token, and 50 parallel redemptions of one authorization code. Exactly one wins each time. That job also caught a real bug. The node-postgres pool had no `error` listener, so a database that dropped an idle connection (a compute restart, a network reset) would have crashed the process.

## What I learned

- **Read the installed package, not just the docs.** SimpleWebAuthn 14's default algorithm list gained ML-DSA-44 on runtimes that support it, so latchkey pins its algorithms itself. node-postgres treats `sslmode=require` as full certificate verification today, but its next major version moves to libpq's meaning, where `require` encrypts without checking the certificate.
- **Referrer policy changes the Origin header.** Under `Referrer-Policy: no-referrer`, Chrome sends `Origin: null` on a form POST even to the page's own origin, so the Origin check accepts `null` only with `Sec-Fetch-Site: same-origin` (D-033).
- **Choose the domain before the first passkey.** Passkeys bind to the relying party ID, and `vercel.app` is on the Public Suffix List, so a passkey made on the Vercel address could never move. latchkey moved to its own domain before sign-up went live (D-035).
- **Count before you spend.** `/token` counts a request against the rate limit before it reads the refresh token, so a 429 proves the token was never used, and the console can send it again later instead of signing the admin out (D-050).

## What's next

Next are the threat model's open rows: KEK rotation with an offline backup, removing or replacing a TOTP factor, and audience-restricted access tokens (their `aud` is the issuer today, so an outside API would need RFC 8707 resource indicators). The stretch goals are PAR, DPoP and dynamic client registration.

The lesson I'm keeping: a security claim is only as good as the test it points to. Writing the threat model with a test title on every row is what turned "I think that's handled" into a list of gaps I could fix.
