/**
 * Dr Bulja's confirmed English primary-navigation slots.
 *
 * CMS records take precedence when present. For an incomplete CMS response,
 * only missing slots are supplied by the site-specific fallback. This avoids
 * displaying a four-item menu when taxonomy-reference links do not resolve.
 * The fallback is deliberately not enabled for other locales.
 */
export interface PrimaryNavItem {
  label: string;
  url: string;
  target?: string | null;
  current?: boolean;
  children?: readonly PrimaryNavItem[] | null;
}

function normalizePath(value: string): string {
  if (!value || !value.startsWith("/")) return value;
  const withoutQuery = value.split(/[?#]/, 1)[0];
  return withoutQuery.replace(/\/+$/, "") || "/";
}

export function reconcilePrimaryNavigation<T extends PrimaryNavItem>(
  expected: readonly T[],
  fromCms: readonly T[],
): { items: T[]; supplementedCount: number; cmsCount: number } {
  const used = new Set<number>();
  let supplementedCount = 0;

  const items = expected.map((fallback) => {
    const expectedHref = normalizePath(fallback.url);
    // Prefer the canonical destination over a label: editors can rename labels.
    let index = fromCms.findIndex((item, position) =>
      !used.has(position) && normalizePath(item.url) === expectedHref,
    );
    // The EmDash menu can retain the title even if a legacy reference produced
    // a different URL; preserve CMS labels, but do not lose the intended slot.
    if (index < 0) {
      index = fromCms.findIndex((item, position) =>
        !used.has(position) && item.label.trim().toLowerCase() === fallback.label.toLowerCase(),
      );
    }
    if (index >= 0) {
      used.add(index);
      const item = fromCms[index];
      // A CMS item has the final say over text and a valid URL. Empty URLs
      // cannot be navigated, so the known canonical route is used instead.
      return item.url ? item : { ...item, url: fallback.url };
    }
    supplementedCount++;
    return fallback;
  });

  // Keep extra items deliberately added by editors instead of deleting them.
  for (let index = 0; index < fromCms.length; index++) {
    if (!used.has(index)) items.push(fromCms[index]);
  }

  return { items, supplementedCount, cmsCount: fromCms.length };
}
