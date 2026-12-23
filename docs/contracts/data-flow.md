# Data-flow contract

## Query ownership

Custom IntelCloud query/I/O ownership is limited to:

- `pages/` for request-specific or one-off route data;
- `layouts/` for document/global data;
- `queries/` for promoted shared I/O knowledge.

`site/`, `components/`, and `structure/` receive prepared data through props and do not call custom EmDash query APIs directly.

An EmDash UI primitive may perform upstream-internal work. That is an upstream integration boundary, not permission to add custom query logic to presentation components. When an upstream primitive hides cache/freshness behavior, verify it at runtime rather than inventing undocumented semantics.

## Promotion rule for queries

Keep a query in the route when it is specific to that request flow. Promote it into `queries/` when at least one of these is true:

- the same I/O knowledge has multiple real callers;
- the capability owns non-trivial upstream coupling that should have one maintenance point;
- promotion creates a meaningful semantic contract rather than a 1:1 rename.

## Locale authority

`Astro.currentLocale` is the request-locale authority. Normalize it through `src/site/config/locale.ts`.

Do not infer locale independently from pathname in components/compositions. Do not keep a second enabled-locale list outside Astro config merely for runtime behavior.

`src/site/config/locale.ts` owns:

- supported locale metadata;
- enabled/default locale projection from Astro config;
- Intl/RSS locale metadata;
- shared date/time formatting policy.

If a locale is enabled in Astro but is not supported by the Platform locale/message contract, fail explicitly rather than silently falling back to another Platform locale.

## Anonymous-entry locale selection (Dr Bulja)

The public locale stays owned by Astro (`Astro.currentLocale`); country detection
**does not** change routing identity or invent translated slugs. At unprefixed
structural entry URLs only (`/`, collection indexes, Contact, Search), request
middleware may issue a temporary redirect to an existing structural locale URL:

1. Previously **manually selected** language stored in the `drbulja_locale` cookie.
2. Cloudflare `request.cf.country`, matched against the conservative country/locale
   map in `src/site/config/geo-locale.ts`.
3. The configured site default (`en`) if neither selects an enabled locale.

The language switcher writes the cookie only when a visitor actively chooses
another language; navigating to or opening a locale-prefixed link never writes
it. The visitor may continue switching languages normally. Browser
`Accept-Language` is intentionally not part of this decision.

Explicit `/fr/...`, `/de/...`, etc. URLs always win. Unprefixed content detail,
taxonomy, legacy WordPress URLs and machine endpoints do **not** auto-redirect:
there is no safe country-only way to reconstruct a translated content slug.
They retain their existing URL identity and strict published-translation policy.
Only supported non-English locales are redirected to; no forced `/en` prefix.

Negotiated responses use HTTP 302 and `Cache-Control: private, no-store`, because
both the manually selected cookie and the client country can vary between users.
No D1 or R2 changes are involved. Cloudflare IP location is only an estimate,
not evidence of citizenship or preferred language.

### Rewrites and canonical route safety

The WordPress public compatibility dispatcher remains in `src/middleware.ts`
**before** GeoIP negotiation: `/researches/`, `/workshops/`, `/patents/`,
`/tutorials/`, and `/solutions/` are rendered via internal taxonomy rewrites;
legacy pagination and `/feed/` aliases keep their pre-GeoIP redirects.
Do not replace this dispatcher when modifying the GeoIP middleware.

An Astro rewrite can re-enter user middleware with an internal pathname.
GeoIP negotiation must only run when the current entry pathname matches
`context.originPathname`, i.e. for a genuinely unprefixed original request.
Locale-prefixed original URLs always win, even if an internal render uses an
unprefixed route.

Public canonical URL generation and SEO stay owned by URL policy. To avoid
self-redirect loops caused by percent-encoded international slugs and
optional final slashes, compare `Astro.originPathname` to the canonical
pathname with `isCanonicalPublicPath`, not raw string inequality. This
comparison does not generate or translate slugs.

## EmDash entries and translations

Do not create a parallel domain-entity layer merely to hide EmDash entries.

Use pure adapters where presentation needs a smaller or normalized props shape. Adapters:

- do not query;
- do not read Astro request/runtime state;
- may normalize entry fields, taxonomy links, dates, or media into component props.

Localized single-entry routes pass the request locale to EmDash. If the installed EmDash API reports that a single-entry result came from a fallback locale, the public IntelCloud route treats that as missing localized content rather than rendering the fallback entry under the requested-locale URL.

Content-detail language navigation resolves translation siblings by translation identity. Only published siblings with a real slug are public language-switcher destinations.

Do not synthesize a translated detail URL by prefixing the current slug or by translating the slug text heuristically.

## Taxonomy locale flow

Taxonomy definition/term queries must receive the request locale where supported by the installed EmDash API.

Taxonomy term links are generated through `src/site/config/url-policy.ts` using the localized term slug returned for the request locale.

Do not assume translated terms share a slug. A generic taxonomy language switcher must not be implemented until it resolves the real translation sibling/slug through an explicit taxonomy-translation capability.

## Search and RSS

Search uses the request locale for the upstream query and the shared URL policy for result destinations.

RSS uses the request locale for content selection and locale-specific `<language>` metadata. Localized RSS routes are generated from the shared route implementation rather than from copied locale-specific source files.

## Inline editing

When a rendered field supports EmDash inline editing, preserve the corresponding `entry.edit` metadata to the element/component that renders that field.

Do not drop edit metadata during an otherwise visual or locale refactor.

## Cache dependencies

When EmDash/query code returns `cacheHint`, the route/layout that owns the response must apply it when Astro response caching is enabled.

If a composed response depends on multiple data sources, apply all available relevant hints. Shared query helpers may merge hints that belong to the data they aggregate, but they do not own the final response cache.

`Base.astro` owns global shell I/O and therefore applies cache hints for identity, shell menus, and footer widget-area data that it loads.

Do not assume an upstream UI primitive contributes a response-level `cacheHint` unless its public contract exposes that behavior.

## Required and optional data

Classify query results by their effect on the page.

### Required data

If required data fails to load, log enough context and return a server error. Do not convert query failure into an empty state or 404.

If required content is successfully queried but does not exist, return HTTP 404 at the requested URL.

A result from the wrong locale is also not valid required localized content when the public strict-locale contract applies.

### Optional enhancement

A caller may explicitly classify data as optional when page correctness does not depend on it, for example a related-content panel.

An optional enhancement may:

- log the failure;
- omit/degrade that enhancement;
- allow the primary page to render.

Do not silently treat arbitrary failures as optional. The decision belongs to the request owner.

## HTTP status

- Invalid/missing route identity → 404.
- Successful localized query with no exact required entry → 404.
- Required query/runtime failure → 500-class response.
- Optional enhancement failure → log + documented graceful degradation.

Do not render a branded "not found" view with HTTP 200 for a missing content URL.

## Public URLs

All content/taxonomy URL construction goes through `src/site/config/url-policy.ts`.

Presentation components consume prepared `href` values where possible. Do not duplicate collection/taxonomy path rules in cards, shell, search results, locale navigation, or compositions.

The URL-policy module also owns structural public route identity used by locale navigation. Another module may ask whether a route is structural; it must not duplicate the route literal set.

Default-locale URLs remain unprefixed. Non-default-locale URLs use Astro i18n URL generation.

## Platform messages versus CMS content

Platform-owned interface copy belongs in `src/site/config/messages.ts`, including shell labels, accessibility text, archive labels, pagination, Search, 404, and locale names.

Do not use `messages.ts` for CMS-authored or site-specific translated content such as Post/Page/Product titles, taxonomy labels, menu item labels, or marketing copy. Those values require a translation-capable CMS/site owner.

## Menu and shell locale data

EmDash menu lookup may support fallback internally. The public IntelCloud shell must only render `primary` and `footer` when an exact menu row exists for the request locale.

Prefer menu entity/reference types for content/taxonomy/collection destinations so translation identity is preserved. A `custom` menu item is just a URL string; the Platform cannot infer a translated slug from it.

Footer widget-area data is site-wide upstream data, not a locale translation group. `Base.astro` prepares strict-locale widget presentation data according to `docs/contracts/site-shell.md`.

## DrBulja chatbot Knowledge Graph

The optional graph capability extends the existing published, locale-scoped
FTS5 chunk projection; it does not modify CMS collections or public routes.
`src/worker.ts` owns the scheduled lifecycle, `queries/chatbot-knowledge-graph/`
owns extraction and graph I/O, and `/api/chat` owns context merging and graceful
FTS5 fallback. Source evidence is required for every graph relation.
See [chatbot-knowledge-graph.md](chatbot-knowledge-graph.md) for the specific
indexing, evidence invalidation, retrieval, operational and verification contract.
