import type { NavigationItemData } from "@components/navigation";
import type { SiteLocale } from "./locale";
import { collectionIndexHref, homeHref, isCanonicalPublicPath, publicHrefPathname, termHref, translationHref } from "./url-policy";
import { getSiteMessages } from "./messages";
import { reconcilePrimaryNavigation } from "./primary-navigation-reconcile";

/**
 * The nine slots confirmed for Dr Bulja's English primary navigation.
 * The actual CMS menu remains preferred; defaults only fill missing slots.
 * Route creation remains owned by url-policy.ts (not by the header markup).
 */
export function preparePrimaryNavigation(
  cmsItems: readonly NavigationItemData[],
  locale: SiteLocale,
  homeTranslationSlug?: string,
): { items: NavigationItemData[]; supplementedCount: number; cmsCount: number } {
  // A Home Page reference can resolve to the translated CMS entry's detail
  // path. The public homepage is structural: use the exact same URL as the
  // brand logo while preserving the CMS label, order and other menu items.
  const canonicalHome = homeHref(locale);
  const homePaths = [canonicalHome, translationHref("pages", "home", locale)];
  if (homeTranslationSlug) homePaths.push(translationHref("pages", homeTranslationSlug, locale));
  const homeLabel = getSiteMessages(locale).shell.home.normalize("NFC").toLowerCase();
  const normalizedItems = cmsItems.map((item) => {
    if (!item.url.startsWith("/") || item.url.startsWith("//")) return item;
    const label = item.label.trim().normalize("NFC").toLowerCase();
    const isHome = homePaths.some((href) => isCanonicalPublicPath(publicHrefPathname(item.url), publicHrefPathname(href)))
      || label === homeLabel || label === "home";
    return isHome ? { ...item, url: canonicalHome } : item;
  });

  if (locale !== "en") {
    // Never manufacture English navigation on a non-English locale.
    return { items: normalizedItems, supplementedCount: 0, cmsCount: cmsItems.length };
  }

  const expected: NavigationItemData[] = [
    { label: "Home", url: homeHref(locale) },
    { label: "Researches", url: termHref("category", { slug: "researches" }, locale) },
    { label: "Workshops", url: termHref("category", { slug: "workshops" }, locale) },
    { label: "Patents", url: termHref("category", { slug: "patents" }, locale) },
    { label: "Products", url: collectionIndexHref("products", locale) },
    { label: "Tutorials", url: termHref("category", { slug: "tutorials" }, locale) },
    { label: "Solutions", url: termHref("category", { slug: "solutions" }, locale) },
    { label: "Services", url: collectionIndexHref("services", locale) },
    { label: "About", url: translationHref("pages", "about", locale) },
  ];

  return reconcilePrimaryNavigation(expected, normalizedItems);
}
