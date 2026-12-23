import { getEmDashEntry, search } from "emdash";

type SearchOptions = {
  locale: string;
  limit?: number;
};

/**
 * Enrich EmDash search hits with the entry-level legacy URL metadata required
 * by the public URL policy. Each lookup is by the exact result slug; no
 * collection-wide scan is performed.
 */
export async function loadPublicSearchResults(query: string, options: SearchOptions) {
  const { locale, limit = 30 } = options;
  const result = await search(query, {
    collections: ["posts", "pages", "products", "services"],
    limit,
    locale,
  });

  const items = await Promise.all(
    result.items.map(async (item) => {
      if (!item.slug) return item;

      if (item.collection === "posts") {
        const entryResult = await getEmDashEntry("posts", item.slug, { locale });
        if (entryResult.error) throw entryResult.error;
        return { ...item, original_url: entryResult.entry?.data.original_url ?? null };
      }
      if (item.collection === "pages") {
        const entryResult = await getEmDashEntry("pages", item.slug, { locale });
        if (entryResult.error) throw entryResult.error;
        return { ...item, original_url: entryResult.entry?.data.original_url ?? null };
      }
      if (item.collection === "products") {
        const entryResult = await getEmDashEntry("products", item.slug, { locale });
        if (entryResult.error) throw entryResult.error;
        return { ...item, original_url: entryResult.entry?.data.original_url ?? null };
      }
      if (item.collection === "services") {
        const entryResult = await getEmDashEntry("services", item.slug, { locale });
        if (entryResult.error) throw entryResult.error;
        return { ...item, original_url: entryResult.entry?.data.original_url ?? null };
      }
      return item;
    }),
  );

  return { items };
}
