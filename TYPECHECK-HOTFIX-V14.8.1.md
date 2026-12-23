# Dr Bulja v14.8.1 — Web Crypto BufferSource typecheck hotfix

**Base:** `drbulja-v14.8-turnstile-session-1h-clean.zip`.

## Symptom

`pnpm verify:platform:strict` failed in `src/pages/api/chat.ts` at the
`crypto.subtle.verify()` call because the decoded HMAC signature was typed as
`Uint8Array<ArrayBufferLike>`, while the current DOM/Web Crypto typings require a
`BufferSource` backed by `ArrayBuffer`.

## Root cause

The Base64URL decoder declared a generic `Uint8Array` return type. With the current
TypeScript/lib DOM definitions that generic can be backed by `ArrayBufferLike`
(which includes `SharedArrayBuffer`), so it is not assignable to the narrower
`BufferSource` accepted by `SubtleCrypto.verify()`.

## Fix

The decoder now returns `ArrayBuffer | null` directly. It fills an explicitly typed
`Uint8Array<ArrayBuffer>` and returns its `.buffer`, so the value passed to
`SubtleCrypto.verify()` matches the Web Crypto contract without casts.

This is a compile-time/type-boundary hotfix only. It does not change:

- the HMAC-SHA256 algorithm;
- the one-hour session lifetime;
- cookie attributes;
- Turnstile Siteverify behavior;
- rate limiting;
- Contact Form behavior.

`verify:chat-session` also contains a regression assertion for the `ArrayBuffer`
decoder contract.
