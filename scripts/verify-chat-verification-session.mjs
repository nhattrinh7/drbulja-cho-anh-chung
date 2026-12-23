import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { webcrypto } from "node:crypto";

const chatApi = await readFile(new URL("../src/pages/api/chat.ts", import.meta.url), "utf8");
const widget = await readFile(new URL("../src/site/shell/ChatbotWidget.astro", import.meta.url), "utf8");

assert.match(chatApi, /CHAT_VERIFICATION_SESSION_TTL_SECONDS = 60 \* 60;/);
assert.match(chatApi, /HttpOnly; Secure; SameSite=Strict/);
assert.match(chatApi, /Path=\/api\/chat/);
assert.match(chatApi, /verificationRequired: true/);
assert.match(chatApi, /verifyChatVerificationSession\(request, env\.TURNSTILE_SECRET\)/);
assert.match(chatApi, /createChatVerificationCookie\(env\.TURNSTILE_SECRET\)/);
assert.match(chatApi, /function base64UrlToArrayBuffer\(value: string\): ArrayBuffer \| null/);
assert.match(chatApi, /const bytes: Uint8Array<ArrayBuffer> = new Uint8Array\(binary\.length\);/);
assert.doesNotMatch(chatApi, /function base64UrlToBytes\(/);
assert.match(widget, /let result = await sendRequest\(\);/);
assert.match(widget, /result\.response\.status === 403 && result\.payload\.verificationRequired === true/);
assert.match(widget, /result = await sendRequest\(turnstileToken\);/);
assert.doesNotMatch(widget, /turnstileToken = await getFreshTurnstileToken\(\);[\s\S]{0,300}addMessage\("user"/);

const encoder = new TextEncoder();
const context = "drbulja-chat-verification-session-v1";
const secret = "test-turnstile-secret-with-enough-entropy";
const derived = await webcrypto.subtle.digest("SHA-256", encoder.encode(`${context}\0${secret}`));
const key = await webcrypto.subtle.importKey(
  "raw",
  derived,
  { name: "HMAC", hash: "SHA-256" },
  false,
  ["sign", "verify"],
);
const expiresAt = Math.floor(Date.now() / 1000) + 3600;
const payload = `v1.${expiresAt}`;
const signature = await webcrypto.subtle.sign("HMAC", key, encoder.encode(payload));
assert.equal(await webcrypto.subtle.verify("HMAC", key, signature, encoder.encode(payload)), true);
assert.equal(await webcrypto.subtle.verify("HMAC", key, signature, encoder.encode(`v1.${expiresAt + 1}`)), false);

console.log("Chat verification session checks: PASS");
