# Dr Bulja — Legacy URL Routing Contract

Baseline: `drbulja-v11`

## Evidence used

- WordPress live site: `https://drbulja.com/`
- WordPress WXR/XML export supplied for Dr Bulja
- EmDash migration data in `seed/seed.json`, including `original_url`
- Current Astro route registry and public URL policy

## Public URL contract

| Route family | Legacy public URL | Internal Astro route | Strategy |
| --- | --- | --- | --- |
| Migrated Post detail | pathname from `original_url` (mostly root-level WordPress permalink) | `/posts/{slug}` | Rewrite legacy → internal; direct internal duplicate redirects to legacy |
| New Post detail | none | `/posts/{slug}` | Direct current convention |
| Posts archive | no separate legacy route preserved by this migration | `/posts` | Direct current convention |
| Migrated Product detail | pathname from `original_url` (root-level WordPress permalink) | `/products/{slug}` | Rewrite legacy → internal; direct internal duplicate redirects to legacy |
| New Product detail | none | `/products/{slug}` | Direct current convention |
| Products archive | `/products/` | `/products` | Public canonical `/products/` |
| Migrated Service detail | `/services/{slug}` | `/services/{slug}` | Direct |
| New Service detail | none | `/services/{slug}` | Direct current convention |
| Services archive | `/services/` | `/services` | Public canonical `/services/` |
| Migrated Page | pathname from `original_url` | `/{slug}` | Direct or rewrite to existing Page owner when needed |
| New Page | none | `/{slug}` | Direct current convention |
| Category: researches | `/researches/` | `/category/researches` | Rewrite |
| Category: workshops | `/workshops/` | `/category/workshops` | Rewrite |
| Category: patents | `/patents/` | `/category/patents` | Rewrite |
| Category: tutorials | `/tutorials/` | `/category/tutorials` | Rewrite |
| Category: solutions | `/solutions/` | `/category/solutions` | Rewrite |
| Tag | `/tag/{slug}` | `/tag/{slug}` | Direct |
| Type | no different legacy pattern verified | `/type/{slug}` | Direct current convention |
| Line | no different legacy pattern verified | `/line/{slug}` | Direct current convention |
| WordPress feed alias | `/feed/` | `/rss.xml` | 308 redirect to `/rss.xml` |
| Legacy category pagination | `/{legacy-category}/page/{n}/` | cursor-based archive | 308 to canonical first-page archive; no fake page-number → cursor mapping |

## Runtime rules

- `src/site/config/url-policy.ts` is the single public URL owner.
- `original_url` is used only for verified migrated entries and only on the default legacy locale.
- Empty `original_url` means the entry uses the current Astro URL convention.
- The root `src/pages/[slug].astro` resolves one-segment legacy Post/Product/Page URLs by direct `original_url` lookup and rewrites to the existing internal owner.
- A public-path collision is treated as an error; the resolver never silently picks a content type.
- Fixed WordPress category aliases are handled by middleware and rendered by the existing category route.
- Internal navigation, RSS, search results, breadcrumbs and related cards must emit public canonical URLs directly.
- Unknown URLs remain normal 404s.

## Duplicate protection

A migrated entry has one canonical public URL. For example:

```text
/wordpress-post-slug-123/      canonical public URL
        ↓ rewrite
/posts/current-emdash-slug     internal render route
```

A direct browser request to the internal route redirects permanently to the canonical public URL. Rewritten requests render normally because `Astro.originPathname` remains the original public path.
