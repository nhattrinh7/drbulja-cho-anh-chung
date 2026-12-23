# Dr Bulja v14.7 — Legacy URLs + CJK redirect-loop hotfix

**Base:** `drbulja-v14.6-geoip-auto-locale.zip` (inherits v14.5 UI, data model and existing functionality).

## Incident and fix

- **404 on five English category archives:** v14.6 accidentally replaced the existing `src/middleware.ts` dispatcher. Restored the original WordPress legacy category rewrites, feed alias and pagination redirects *before* GeoIP handling. These archives keep their original public URLs; no new physical pages or fake CMS slugs.
- **Redirect-loop protection for locale paths:** GeoIP now checks `context.originPathname` and skips negotiation on internally rewritten paths. A rewrite from `/ja/...`, `/ko/...` or `/zh/...` must not be interpreted as a new visit to `/products`, `/services`, etc.
- **CJK canonical-loop protection:** all seven server-rendered routes comparing origin and canonical path now use a shared URL-policy function. It treats raw Unicode and percent-encoded representations (and harmless trailing-slash differences) as the same public pathname. It still redirects a genuinely different URL to the actual canonical URL.

The existing manual-choice cookie > GeoIP > English fallback, explicit-locale-URL priority, 7 locales, language switcher and strict translated-slug routing remain unchanged. No seed, D1, R2, secrets or new bindings are required.

## Automated validation executed here

PASS:

- `node scripts/verify-auto-locale.mjs`: 33 country mappings, saved preference, 7 redirects, 10 untouched paths, 5 restored legacy rewrites, 3 legacy redirect aliases, 30 rewrite re-entry cases and 6 CJK path checks.
- `node scripts/verify-platform-architecture.mjs --strict-imports --import-parser=legacy`.
- `node scripts/verify-i18n-topology.mjs`.
- `node scripts/verify-platform-inventory.mjs`.
- `node scripts/verify-structure-contracts.mjs`.

**Not available in this environment:** full Astro/EmDash install, `pnpm typecheck`, `pnpm build`, and actual Cloudflare HTTP tests. Production loop mechanism is guarded against at both layers, but final runtime confirmation must be obtained after deployment.

## Before release

```bash
pnpm install --frozen-lockfile
pnpm verify:auto-locale
pnpm verify:platform:strict
pnpm typecheck
pnpm build
pnpm deploy
pnpm verify:routing-hotfix --base-url https://drbulja.trinhminhnhatym.workers.dev
```

Or run `node scripts/verify-routing-hotfix.mjs --base-url https://drbulja.trinhminhnhatym.workers.dev`. This last test validates 20 HTTP URLs on the deployed Worker with a hard limit on redirect chains.

On completion manually verify: five English archives, category archives for `ja/ko/zh`, a translated detail route in each language, switching languages, GeoIP redirect from unprefixed `/`, existing English WordPress detail URL, and `/feed/`. Retesting on the deployed Worker should be done with a clean cookie session.
