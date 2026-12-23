import type { APIRoute } from "astro";
import { loadPublicSearchResults } from "@queries/search-results";
import { resolveSiteLocale } from "@site/config/locale";
import { searchResultHref } from "@site/config/url-policy";

export const prerender = false;

export const GET: APIRoute = async ({ url, currentLocale }) => {
  const locale = resolveSiteLocale(currentLocale);
  const query = url.searchParams.get("q")?.trim() || "";

  if (!query) {
    return Response.json({ items: [] }, { headers: { "Cache-Control": "no-store" } });
  }

  try {
    const { items } = await loadPublicSearchResults(query, { locale, limit: 8 });
    const linked = items.flatMap((item) => {
      const href = searchResultHref(item, locale);
      if (!href) return [];
      return [{ title: item.title ?? "", collection: item.collection ?? "", href }];
    });
    return Response.json({ items: linked }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error(`[search-api:${locale}] Failed to search "${query}":`, error);
    return Response.json({ items: [] }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
};
