import type { APIRoute } from "astro";
import { getEmDashEntry, getTaxonomyTermsWithCacheHint, getTranslations } from "emdash";

import { loadListing } from "@queries/listing";
import { DEFAULT_SITE_LOCALE, SITE_LOCALES, type SiteLocale } from "@site/config/locale";
import {
  absoluteUrl,
  collectionIndexHref,
  entryHref,
  homeHref,
  localizePublicHref,
  termHref,
  type RoutableCollection,
  type RoutableTaxonomy,
} from "@site/config/url-policy";

const DEFAULT_HOME_IDENTITY_SLUG = "home";
const CONTENT_COLLECTIONS: readonly RoutableCollection[] = ["pages", "posts", "products", "services"];
const TAXONOMIES: readonly RoutableTaxonomy[] = ["category", "tag", "type", "line"];

async function loadAllEntries(collection: RoutableCollection, locale: SiteLocale) {
  const entries: Array<any> = [];
  let cursor: string | undefined;

  do {
    const result = await loadListing(collection, {
      locale,
      orderBy: { created_at: "asc" },
      limit: 100,
      cursor,
    });
    if (result.error) throw result.error;
    entries.push(...result.entries);
    cursor = result.nextCursor ?? undefined;
  } while (cursor);

  return entries;
}

function flattenTerms<T extends { children?: readonly T[] }>(terms: readonly T[]): T[] {
  return terms.flatMap((term) => [term, ...flattenTerms(term.children ?? [])]);
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export const GET: APIRoute = async ({ site, url }) => {
  const siteUrl = site?.toString() || url.origin;
  const publicPaths = new Set<string>();

  try {
    const sourceHomeResult = await getEmDashEntry("pages", DEFAULT_HOME_IDENTITY_SLUG, {
      locale: DEFAULT_SITE_LOCALE,
    });
    if (sourceHomeResult.error) throw sourceHomeResult.error;

    const homeSlugByLocale = new Map<SiteLocale, string>();
    if (sourceHomeResult.entry && !sourceHomeResult.fallbackLocale) {
      homeSlugByLocale.set(DEFAULT_SITE_LOCALE, sourceHomeResult.entry.id);
      const translations = await getTranslations("pages", sourceHomeResult.entry.data.id);
      if (translations.error) throw translations.error;
      for (const translation of translations.translations) {
        if (
          translation.status === "published" &&
          translation.slug &&
          SITE_LOCALES.includes(translation.locale as SiteLocale)
        ) {
          homeSlugByLocale.set(translation.locale as SiteLocale, translation.slug);
        }
      }
    }

    for (const locale of SITE_LOCALES) {
      // Structural public routes that remain valid without inventing content slugs.
      publicPaths.add(collectionIndexHref("posts", locale));
      publicPaths.add(collectionIndexHref("products", locale));
      publicPaths.add(collectionIndexHref("services", locale));
      publicPaths.add(localizePublicHref("/contact", locale));

      const homeSlug = homeSlugByLocale.get(locale);
      if (homeSlug) publicPaths.add(homeHref(locale));

      for (const collection of CONTENT_COLLECTIONS) {
        const entries = await loadAllEntries(collection, locale);
        for (const entry of entries) {
          if (collection === "pages" && homeSlug && entry.id === homeSlug) continue;
          publicPaths.add(entryHref(collection, entry, locale));
        }
      }

      for (const taxonomy of TAXONOMIES) {
        const result = await getTaxonomyTermsWithCacheHint(taxonomy, {
          includeCounts: false,
          locale,
        });
        for (const term of flattenTerms(result.data)) {
          // `getTaxonomyTerms` is locale-scoped; this extra guard prevents a
          // future fallback change from leaking a source-locale slug.
          if (term.locale !== locale) continue;
          publicPaths.add(termHref(taxonomy, term, locale));
        }
      }
    }
  } catch (error) {
    console.error("[sitemap] Failed to build public URL inventory:", error);
    return new Response("Unable to build sitemap", { status: 500 });
  }

  const urls = [...publicPaths]
    .map((path) => `  <url><loc>${escapeXml(absoluteUrl(path, siteUrl))}</loc></url>`)
    .join("\n");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`,
    {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    },
  );
};
