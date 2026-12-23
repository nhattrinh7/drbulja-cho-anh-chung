import { getRelativeLocaleUrl } from "astro:i18n";
import { DEFAULT_SITE_LOCALE, SITE_LOCALES, type SiteLocale } from "./locale";

/** Single public-URL owner for the Dr Bulja site. */
export type RoutableCollection = "posts" | "pages" | "products" | "services";
export type RoutableTaxonomy = "category" | "tag" | "type" | "line";
export type ListableCollection = "posts" | "products" | "services";

const LEGACY_SITE_ORIGIN = "https://drbulja.com";
const LEGACY_SITE_HOSTS = new Set(["drbulja.com", "www.drbulja.com"]);

const COLLECTION_BASE: Record<RoutableCollection, string> = {
  posts: "/posts",
  pages: "", // seed.json: pages.urlPattern === "/{slug}"
  products: "/products",
  services: "/services",
};

const COLLECTION_INDEX: Record<ListableCollection, string> = {
  posts: "/posts",
  products: "/products",
  services: "/services",
};

/** Verified WordPress archive paths that remain public canonical URLs. */
const LEGACY_COLLECTION_INDEX: Partial<Record<ListableCollection, string>> = {
  products: "/products/",
  services: "/services/",
};

const TAXONOMY_BASE: Record<RoutableTaxonomy, string> = {
  category: "/category",
  tag: "/tag",
  type: "/type",
  line: "/line",
};

/** WordPress category archive routes verified from the legacy site. */
const LEGACY_CATEGORY_PUBLIC_PATH_BY_SLUG: Readonly<Record<string, string>> = {
  researches: "/researches/",
  workshops: "/workshops/",
  patents: "/patents/",
  tutorials: "/tutorials/",
  solutions: "/solutions/",
};

const STRUCTURAL_PUBLIC_PATHS = new Set([
  "/",
  "/posts",
  "/products",
  "/services",
  "/search",
  "/search.json",
  "/contact",
  "/category",
  "/tag",
  "/type",
  "/line",
  "/rss.xml",
]);

export interface RoutableEntry {
  id: string;
  data: {
    slug?: string | null;
    original_url?: string | null;
  };
}
export interface RoutableTerm { slug: string; label: string }
export interface TermLink { label: string; href: string }

function splitHref(href: string): { pathname: string; suffix: string } {
  const match = href.match(/^([^?#]*)([?#].*)?$/);
  return { pathname: match?.[1] || href, suffix: match?.[2] || "" };
}

/** Normalize only for lookup/comparison. This is not the canonical representation. */
export function normalizeLookupPath(pathname: string): string {
  const path = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const collapsed = path.replace(/\/{2,}/g, "/");
  if (collapsed === "/") return "/";
  return collapsed.replace(/\/+$/, "");
}

export function isStructuralPublicPath(path: string): boolean {
  return STRUCTURAL_PUBLIC_PATHS.has(normalizeLookupPath(path));
}

/**
 * Safe anonymous entry routes for cookie/GeoIP locale negotiation. Content
 * detail/taxonomy URLs are excluded because translated slugs are CMS data.
 * Search JSON, RSS and other machine-readable endpoints are also excluded.
 */
const AUTO_LOCALE_ENTRY_PATHS = new Set([
  "/",
  COLLECTION_INDEX.posts,
  COLLECTION_INDEX.products,
  COLLECTION_INDEX.services,
  "/search",
  "/contact",
]);

export function isAutoLocaleEntryPath(pathname: string): boolean {
  return AUTO_LOCALE_ENTRY_PATHS.has(normalizeLookupPath(pathname));
}

export function isRoutableCollection(value: string): value is RoutableCollection {
  return Object.prototype.hasOwnProperty.call(COLLECTION_BASE, value);
}

export function entrySlug(entry: RoutableEntry): string {
  return entry.id.split("/").filter(Boolean).at(-1) || entry.id;
}

export function localizePath(path: string, locale: SiteLocale = DEFAULT_SITE_LOCALE): string {
  return getRelativeLocaleUrl(locale, path.replace(/^\/+/, ""));
}

export function homeHref(locale: SiteLocale = DEFAULT_SITE_LOCALE): string {
  return getRelativeLocaleUrl(locale, "");
}

function collectionEntryPath(collection: RoutableCollection, slug: string): string {
  const base = COLLECTION_BASE[collection];
  return `${base}/${encodeURIComponent(slug)}`.replace(/\/+/g, "/");
}

function taxonomyInternalPath(taxonomy: RoutableTaxonomy, slug: string): string {
  return `${TAXONOMY_BASE[taxonomy]}/${encodeURIComponent(slug)}`;
}

export function internalEntryPath(collection: RoutableCollection, slug: string): string {
  return collectionEntryPath(collection, slug);
}

export function internalTaxonomyPath(taxonomy: RoutableTaxonomy, slug: string): string {
  return taxonomyInternalPath(taxonomy, slug);
}

function legacyCategorySlugFromPublicPath(pathname: string): string | null {
  const normalized = normalizeLookupPath(pathname);
  for (const [slug, publicPath] of Object.entries(LEGACY_CATEGORY_PUBLIC_PATH_BY_SLUG)) {
    if (normalized === normalizeLookupPath(publicPath)) return slug;
  }
  return null;
}

/**
 * Resolve one of Dr Bulja's five canonical category identities from either
 * its internal taxonomy path (`/category/researches`) or verified legacy
 * public path (`/researches/`). This returns the default-locale identity
 * slug only; callers must resolve a target-locale sibling by translation
 * group before constructing a localized taxonomy URL.
 */
export function categoryIdentitySlugFromHref(href: string): string | null {
  if (!href || href.startsWith("#") || href.startsWith("?")) return null;
  if (/^[a-z][a-z\d+.-]*:/i.test(href) || href.startsWith("//")) return null;

  const { pathname } = splitHref(href);
  const normalized = normalizeLookupPath(pathname);
  const legacySlug = legacyCategorySlugFromPublicPath(normalized);
  if (legacySlug) return legacySlug;

  const categoryPrefix = `${TAXONOMY_BASE.category}/`;
  if (!normalized.startsWith(categoryPrefix)) return null;

  let slug = normalized.slice(categoryPrefix.length);
  try { slug = decodeURIComponent(slug); } catch {}

  return Object.prototype.hasOwnProperty.call(LEGACY_CATEGORY_PUBLIC_PATH_BY_SLUG, slug)
    ? slug
    : null;
}

function legacyPathFromOriginalUrl(entry: RoutableEntry): string | null {
  const raw = entry.data.original_url?.trim();
  if (!raw) return null;

  try {
    const url = new URL(raw);
    if (!LEGACY_SITE_HOSTS.has(url.hostname.toLowerCase())) return null;
    return url.pathname || "/";
  } catch {
    return null;
  }
}

export function entryHref(
  collection: RoutableCollection,
  entry: RoutableEntry,
  locale: SiteLocale = DEFAULT_SITE_LOCALE,
): string {
  // `original_url` belongs to the legacy/default-locale entry. A translation
  // without its own verified legacy contract must use the current route.
  if (locale === DEFAULT_SITE_LOCALE) {
    const legacyPath = legacyPathFromOriginalUrl(entry);
    if (legacyPath) return legacyPath;
  }

  return localizePath(collectionEntryPath(collection, entrySlug(entry)), locale);
}

export function translationHref(
  collection: RoutableCollection,
  slug: string,
  locale: SiteLocale = DEFAULT_SITE_LOCALE,
): string {
  return localizePath(collectionEntryPath(collection, slug), locale);
}

export function collectionIndexHref(
  collection: ListableCollection,
  locale: SiteLocale = DEFAULT_SITE_LOCALE,
): string {
  if (locale === DEFAULT_SITE_LOCALE) {
    const legacyPath = LEGACY_COLLECTION_INDEX[collection];
    if (legacyPath) return legacyPath;
  }
  return localizePath(COLLECTION_INDEX[collection], locale);
}

export function termHref(
  taxonomy: RoutableTaxonomy,
  term: Pick<RoutableTerm, "slug">,
  locale: SiteLocale = DEFAULT_SITE_LOCALE,
): string {
  if (taxonomy === "category" && locale === DEFAULT_SITE_LOCALE) {
    const legacyPath = LEGACY_CATEGORY_PUBLIC_PATH_BY_SLUG[term.slug];
    if (legacyPath) return legacyPath;
  }
  return localizePath(taxonomyInternalPath(taxonomy, term.slug), locale);
}

export function toTermLinks(
  taxonomy: RoutableTaxonomy,
  terms: readonly RoutableTerm[],
  locale: SiteLocale = DEFAULT_SITE_LOCALE,
): TermLink[] {
  return terms.map((term) => ({ label: term.label, href: termHref(taxonomy, term, locale) }));
}

/** Fixed WordPress category archive -> existing Astro taxonomy render route. */
export function legacyCategoryRewriteTarget(pathname: string): string | null {
  const slug = legacyCategorySlugFromPublicPath(pathname);
  return slug ? internalTaxonomyPath("category", slug) : null;
}

/**
 * WordPress page-number pagination cannot truthfully map to EmDash cursors.
 * Old category pagination therefore redirects to the canonical first page.
 */
export function legacyCategoryPaginationCanonical(pathname: string): string | null {
  const segments = normalizeLookupPath(pathname).split("/").filter(Boolean);
  if (segments.length !== 3 || segments[1] !== "page" || !/^\d+$/.test(segments[2] ?? "")) {
    return null;
  }
  const slug = legacyCategorySlugFromPublicPath(`/${segments[0]}`);
  return slug ? LEGACY_CATEGORY_PUBLIC_PATH_BY_SLUG[slug] ?? null : null;
}

/** Absolute legacy URL variants used for direct runtime `original_url` lookup. */
export function legacyOriginalUrlCandidates(pathname: string): string[] {
  const normalized = normalizeLookupPath(pathname);
  if (normalized === "/") return [`${LEGACY_SITE_ORIGIN}/`];
  const withoutSlash = `${LEGACY_SITE_ORIGIN}${normalized}`;
  return [withoutSlash, `${withoutSlash}/`];
}

/** Pathname of a public href, for origin-vs-canonical comparisons. */
export function publicHrefPathname(href: string): string {
  return new URL(href, "https://public-url-policy.invalid").pathname;
}

/**
 * Compare browser-visible request paths with canonical public paths without
 * looping on URL-encoded CJK slugs, alternate hex escape case, Unicode
 * normalization or an optional final slash. This comparison is only for the
 * redirect decision; public canonical URLs are still emitted by URL policy.
 * decodeURI intentionally keeps percent-encoded reserved separators intact.
 */
export function isCanonicalPublicPath(actual: string, canonical: string): boolean {
  const comparable = (value: string): string => {
    const path = normalizeLookupPath(value);
    try {
      return decodeURI(path).normalize("NFC");
    } catch {
      // A malformed escape must not crash the public page request.
      return path.normalize("NFC");
    }
  };
  return comparable(actual) === comparable(canonical);
}

export function localizePublicHref(href: string, locale: SiteLocale = DEFAULT_SITE_LOCALE): string {
  if (!href || href.startsWith("#") || href.startsWith("?")) return href;
  if (/^[a-z][a-z\d+.-]*:/i.test(href) || href.startsWith("//")) return href;
  if (!href.startsWith("/") || href.startsWith("/_emdash/")) return href;

  const { pathname: rawPathname, suffix } = splitHref(href);
  const normalized = normalizeLookupPath(rawPathname);
  const firstSegment = normalized.split("/").filter(Boolean)[0];
  if (firstSegment && (SITE_LOCALES as readonly string[]).includes(firstSegment)) return href;

  if (normalized === "/home") return `${homeHref(locale)}${suffix}`;

  const legacyCategorySlug = legacyCategorySlugFromPublicPath(normalized);
  if (legacyCategorySlug) {
    if (locale === DEFAULT_SITE_LOCALE) {
      return `${LEGACY_CATEGORY_PUBLIC_PATH_BY_SLUG[legacyCategorySlug]}${suffix}`;
    }
    return `${localizePath(taxonomyInternalPath("category", legacyCategorySlug), locale)}${suffix}`;
  }

  const categoryPrefix = `${TAXONOMY_BASE.category}/`;
  if (normalized.startsWith(categoryPrefix)) {
    const slug = normalized.slice(categoryPrefix.length);
    const legacyPath = LEGACY_CATEGORY_PUBLIC_PATH_BY_SLUG[slug];
    if (legacyPath && locale === DEFAULT_SITE_LOCALE) return `${legacyPath}${suffix}`;
  }

  if (locale === DEFAULT_SITE_LOCALE) {
    for (const [collection, legacyPath] of Object.entries(LEGACY_COLLECTION_INDEX) as Array<[ListableCollection, string]>) {
      if (normalized === normalizeLookupPath(COLLECTION_INDEX[collection])) {
        return `${legacyPath}${suffix}`;
      }
    }
  }

  return `${localizePath(rawPathname, locale)}${suffix}`;
}

export function searchResultHref(
  result: {
    collection?: string | null;
    slug?: string | null;
    id: string;
    original_url?: string | null;
  },
  locale: SiteLocale = DEFAULT_SITE_LOCALE,
): string | null {
  if (!result.collection || !isRoutableCollection(result.collection) || !result.slug) return null;
  return entryHref(
    result.collection,
    { id: result.slug, data: { slug: result.slug, original_url: result.original_url } },
    locale,
  );
}

export function absoluteUrl(path: string, siteUrl: string | URL): string {
  return new URL(path, siteUrl).toString();
}
