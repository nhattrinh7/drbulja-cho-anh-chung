import type { SiteLocale } from "./locale";

/**
 * Manual language-switcher preference. A cookie is used so SSR can read the
 * choice before deciding whether to redirect the unprefixed homepage.
 * The cookie is written ONLY by a manual language-switcher click.
 */
export const LOCALE_PREFERENCE_COOKIE = "drbulja_locale";

/**
 * Countries where a supported non-English language is an appropriate default.
 * This is a conservative, country-level mapping, not a nationality detector.
 * Mixed-language countries such as BE/CH/CA and Traditional-Chinese regions
 * (TW/HK/MO) intentionally remain English unless the visitor selects a locale.
 * Never use browser language as an implicit fallback.
 */
const COUNTRY_LANGUAGE_GROUPS: Readonly<Partial<Record<SiteLocale, readonly string[]>>> = {
  fr: [
    "FR", "MC", // France, Monaco
    "BJ", "BF", "BI", "CM", "CF", "TD", "CD", "CG", "CI",
    "DJ", "GA", "GN", "MG", "ML", "NE", "SN", "TG",
  ],
  de: ["DE", "AT", "LI"],
  es: [
    "ES", "MX", "AR", "BO", "CL", "CO", "CR", "CU", "DO", "EC",
    "SV", "GQ", "GT", "HN", "NI", "PA", "PY", "PE", "PR", "UY", "VE",
  ],
  ja: ["JP"],
  ko: ["KR", "KP"],
  zh: ["CN"],
};

const COUNTRY_TO_LOCALE: Readonly<Record<string, SiteLocale>> =
  Object.fromEntries(
    Object.entries(COUNTRY_LANGUAGE_GROUPS).flatMap(([locale, countries]) =>
      (countries ?? []).map((country) => [country, locale as SiteLocale]),
    ),
  );

/** GeoIP is an estimate; missing and unsupported countries return null. */
export function countryPreferredLocale(country: unknown): SiteLocale | null {
  if (typeof country !== "string") return null;
  return COUNTRY_TO_LOCALE[country.trim().toUpperCase()] ?? null;
}

/** Server-side preference: manual cookie > Cloudflare country > site default. */
export function resolveAutomaticSiteLocale(
  savedPreference: unknown,
  country: unknown,
  enabledLocales: readonly SiteLocale[],
  defaultLocale: SiteLocale,
): SiteLocale {
  if (
    typeof savedPreference === "string" &&
    enabledLocales.includes(savedPreference as SiteLocale)
  ) {
    return savedPreference as SiteLocale;
  }

  const geoLocale = countryPreferredLocale(country);
  return geoLocale && enabledLocales.includes(geoLocale) ? geoLocale : defaultLocale;
}
