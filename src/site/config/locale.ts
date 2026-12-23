import { i18n } from "astro:config/client";

/**
 * Locale metadata supported by this Dr Bulja delivery.
 *
 * Enabled locales still come from `astro.config.mjs` through Astro's i18n
 * client config. This registry only owns per-locale runtime metadata required
 * by Intl/RSS/document rendering; it is not a second enabled-locale list.
 */
const LOCALE_CONFIG = {
	en: { intl: "en-US", rssLanguage: "en-us", direction: "ltr", englishName: "English" },
	fr: { intl: "fr-FR", rssLanguage: "fr-fr", direction: "ltr", englishName: "French" },
	de: { intl: "de-DE", rssLanguage: "de-de", direction: "ltr", englishName: "German" },
	es: { intl: "es-ES", rssLanguage: "es-es", direction: "ltr", englishName: "Spanish" },
	ja: { intl: "ja-JP", rssLanguage: "ja-jp", direction: "ltr", englishName: "Japanese" },
	ko: { intl: "ko-KR", rssLanguage: "ko-kr", direction: "ltr", englishName: "Korean" },
	zh: { intl: "zh-CN", rssLanguage: "zh-cn", direction: "ltr", englishName: "Simplified Chinese" },
} as const;

export type SiteLocale = keyof typeof LOCALE_CONFIG;
export type TextDirection = (typeof LOCALE_CONFIG)[SiteLocale]["direction"];

/** Supported locale metadata keys; enabled locales are `SITE_LOCALES`. */
const LOCALE_METADATA_KEYS = Object.freeze(
	Object.keys(LOCALE_CONFIG) as SiteLocale[],
);

function canonicalLocale(value: string): string {
	try {
		return Intl.getCanonicalLocales(value)[0] ?? value;
	} catch {
		return value;
	}
}

export function isSiteLocale(value: unknown): value is SiteLocale {
	if (typeof value !== "string") return false;
	const normalized = canonicalLocale(value).toLowerCase();
	return (LOCALE_METADATA_KEYS as readonly string[]).includes(normalized);
}

const configuredLocales = (i18n?.locales ?? []).flatMap((locale) => {
	if (typeof locale === "string") return [locale];
	return locale.codes ?? [];
});

const normalizedConfiguredLocales = configuredLocales.map((locale) =>
	canonicalLocale(locale).toLowerCase(),
);

const unsupportedLocales = normalizedConfiguredLocales.filter(
	(locale) => !isSiteLocale(locale),
);

if (unsupportedLocales.length > 0) {
	throw new Error(
		`Unsupported Dr Bulja locale(s): ${unsupportedLocales.join(", ")}. ` +
			"Add locale metadata and complete UI messages before enabling them.",
	);
}

const enabledLocales = normalizedConfiguredLocales.filter(isSiteLocale);

/** Locale đang bật cho site; lấy trực tiếp từ Astro i18n config. */
export const SITE_LOCALES: readonly SiteLocale[] =
	enabledLocales.length > 0 ? enabledLocales : ["en"];

/** Default locale đang bật cho site. */
const configuredDefaultLocale =
	typeof i18n?.defaultLocale === "string"
		? canonicalLocale(i18n.defaultLocale).toLowerCase()
		: undefined;

export const DEFAULT_SITE_LOCALE: SiteLocale =
	isSiteLocale(configuredDefaultLocale) &&
	SITE_LOCALES.includes(configuredDefaultLocale)
		? configuredDefaultLocale
		: SITE_LOCALES[0];

/** Compatibility export cho code cũ trong quá trình chuyển đổi. */
export const SITE_LANG = DEFAULT_SITE_LOCALE;

/**
 * Keep the existing Dr Bulja presentation timezone unchanged. Cloudflare
 * workers execute in UTC; Intl receives an explicit display timezone.
 */
export const SITE_TIME_ZONE = "Asia/Ho_Chi_Minh";

export type DateStyle = "long" | "short";

const DATE_FORMATS: Record<DateStyle, Intl.DateTimeFormatOptions> = {
	long: { day: "numeric", month: "long", year: "numeric" },
	short: { day: "2-digit", month: "2-digit", year: "numeric" },
};

export function resolveSiteLocale(
	locale: string | null | undefined,
): SiteLocale {
	if (typeof locale !== "string") return DEFAULT_SITE_LOCALE;
	const normalized = canonicalLocale(locale).toLowerCase();
	return isSiteLocale(normalized) && SITE_LOCALES.includes(normalized)
		? normalized
		: DEFAULT_SITE_LOCALE;
}

export function getIntlLocale(locale: SiteLocale): string {
	return LOCALE_CONFIG[locale].intl;
}

export function getRssLanguage(locale: SiteLocale): string {
	return LOCALE_CONFIG[locale].rssLanguage;
}

export function getTextDirection(locale: SiteLocale): TextDirection {
	return LOCALE_CONFIG[locale].direction;
}

/** English language name used by cross-locale system/API messaging. */
export function getLocaleEnglishName(locale: SiteLocale): string {
	return LOCALE_CONFIG[locale].englishName;
}

/** Compatibility export cho RSS mặc định. */
export const RSS_LANGUAGE = getRssLanguage(DEFAULT_SITE_LOCALE);

/** Compatibility export cho Intl locale mặc định. */
export const SITE_LOCALE = getIntlLocale(DEFAULT_SITE_LOCALE);

/** Định dạng ngày theo locale request và múi giờ của site. */
export function formatDate(
	date: Date | null | undefined,
	style: DateStyle = "long",
	locale: SiteLocale = DEFAULT_SITE_LOCALE,
): string {
	if (!date) return "";

	return date.toLocaleDateString(getIntlLocale(locale), {
		...DATE_FORMATS[style],
		timeZone: SITE_TIME_ZONE,
	});
}

/** Tạo formatter giữ locale để truyền xuống adapter/presentation. */
export function createDateFormatter(
	locale: SiteLocale,
	style: DateStyle = "long",
) {
	return (date: Date | null | undefined) => formatDate(date, style, locale);
}
