import type { LocaleLinkData } from "@components/navigation";
import { SITE_LOCALES, isSiteLocale, type SiteLocale } from "./locale";
import {
  isRoutableCollection,
  isStructuralPublicPath,
  homeHref,
  localizePath,
  termHref,
  translationHref,
  type RoutableCollection,
  type RoutableTaxonomy,
} from "./url-policy";

interface TranslationSummary {
  locale: string;
  slug: string | null;
  status: string;
}

function normalizePathname(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  return `/${pathname.split("/").filter(Boolean).join("/")}`;
}

/** Remove the configured locale prefix while keeping the application route. */
export function unlocalizePathname(pathname: string): string {
  const segments = pathname.split("/").filter(Boolean);
  const first = segments[0];

  if (first && (SITE_LOCALES as readonly string[]).includes(first)) {
    segments.shift();
  }

  return normalizePathname(`/${segments.join("/")}`);
}

/**
 * Locale links for route shapes whose path is identical in every locale.
 * Detail routes and taxonomy routes are deliberately excluded because their
 * translated slugs can differ.
 */
export function structuralLocaleLinks(
  url: URL,
  currentLocale: SiteLocale,
  labels: Record<SiteLocale, string>,
): LocaleLinkData[] {
  const path = unlocalizePathname(url.pathname);
  if (!isStructuralPublicPath(path)) return [];

  return SITE_LOCALES.map((locale) => ({
    locale,
    label: labels[locale],
    href: `${localizePath(path, locale)}${url.search}`,
    current: locale === currentLocale,
  }));
}


/**
 * Locale links for the CMS-backed homepage. The translated entry slug is still
 * required as proof that a published sibling exists, but the public destination
 * is the structural locale homepage (`/`, `/fr`, `/de`, ...), not `/{slug}`.
 */
export function homeTranslationLocaleLinks(
  translations: readonly TranslationSummary[],
  currentLocale: SiteLocale,
  labels: Record<SiteLocale, string>,
): LocaleLinkData[] {
  const publishedLocales = new Set<SiteLocale>();

  for (const translation of translations) {
    if (
      translation.status !== "published" ||
      !translation.slug ||
      !isSiteLocale(translation.locale) ||
      !SITE_LOCALES.includes(translation.locale)
    ) {
      continue;
    }
    publishedLocales.add(translation.locale);
  }

  return SITE_LOCALES.flatMap((locale) =>
    publishedLocales.has(locale)
      ? [{
          locale,
          label: labels[locale],
          href: homeHref(locale),
          current: locale === currentLocale,
        } satisfies LocaleLinkData]
      : [],
  );
}


export interface TermTranslationSummary {
  locale: string;
  slug: string;
}

/** Locale links for taxonomy translation-group siblings with real slugs. */
export function taxonomyTranslationLocaleLinks(
  taxonomy: RoutableTaxonomy,
  translations: readonly TermTranslationSummary[],
  currentLocale: SiteLocale,
  labels: Record<SiteLocale, string>,
): LocaleLinkData[] {
  const byLocale = new Map<SiteLocale, string>();

  for (const translation of translations) {
    if (
      !translation.slug ||
      !isSiteLocale(translation.locale) ||
      !SITE_LOCALES.includes(translation.locale)
    ) {
      continue;
    }
    byLocale.set(
      translation.locale,
      termHref(taxonomy, { slug: translation.slug }, translation.locale),
    );
  }

  return SITE_LOCALES.flatMap((locale) => {
    const href = byLocale.get(locale);
    if (!href) return [];
    return [{
      locale,
      label: labels[locale],
      href,
      current: locale === currentLocale,
    } satisfies LocaleLinkData];
  });
}

/**
 * Locale links for EmDash content translations. Only published translations
 * with a real slug are public destinations; draft/scheduled siblings are not
 * exposed by the switcher.
 */
export function contentTranslationLocaleLinks(
  collection: string,
  translations: readonly TranslationSummary[],
  currentLocale: SiteLocale,
  labels: Record<SiteLocale, string>,
): LocaleLinkData[] {
  if (!isRoutableCollection(collection)) return [];

  const byLocale = new Map<SiteLocale, string>();

  for (const translation of translations) {
    if (
      translation.status !== "published" ||
      !translation.slug ||
      !isSiteLocale(translation.locale) ||
      !SITE_LOCALES.includes(translation.locale)
    ) {
      continue;
    }

    byLocale.set(
      translation.locale,
      translationHref(
        collection as RoutableCollection,
        translation.slug,
        translation.locale,
      ),
    );
  }

  return SITE_LOCALES.flatMap((locale) => {
    const href = byLocale.get(locale);
    if (!href) return [];

    return [
      {
        locale,
        label: labels[locale],
        href,
        current: locale === currentLocale,
      } satisfies LocaleLinkData,
    ];
  });
}
