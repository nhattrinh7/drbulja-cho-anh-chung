import { defineMiddleware } from "astro:middleware";
import {
  LOCALE_PREFERENCE_COOKIE,
  resolveAutomaticSiteLocale,
} from "@site/config/geo-locale";
import { DEFAULT_SITE_LOCALE, SITE_LOCALES } from "@site/config/locale";
import {
  isAutoLocaleEntryPath,
  legacyCategoryPaginationCanonical,
  legacyCategoryRewriteTarget,
  localizePath,
  normalizeLookupPath,
} from "@site/config/url-policy";

/**
 * Preserve WordPress public paths before running GeoIP negotiation.
 * Rewrites re-enter Astro middleware; use originPathname to ensure that an
 * internal rewrite (especially one from a /ja, /ko or /zh route) cannot be
 * mistaken for a fresh visitor at an unprefixed entry point.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname, search } = context.url;

  // The pre-v14.6 WordPress compatibility dispatcher must remain active.
  if (pathname === "/feed" || pathname === "/feed/") {
    return context.redirect(`/rss.xml${search}`, 308);
  }

  const paginationCanonical = legacyCategoryPaginationCanonical(pathname);
  if (paginationCanonical) {
    return context.redirect(`${paginationCanonical}${search}`, 308);
  }

  const rewriteTarget = legacyCategoryRewriteTarget(pathname);
  if (rewriteTarget) {
    return context.rewrite(`${rewriteTarget}${search}`);
  }

  if (context.request.method !== "GET" && context.request.method !== "HEAD") {
    return next();
  }

  const normalizedPathname = normalizeLookupPath(pathname);
  const originalPathname = normalizeLookupPath(context.originPathname);
  // Don't negotiate an internally rewritten URL; keep the originally
  // requested localized URL authoritative.
  if (originalPathname !== normalizedPathname || !isAutoLocaleEntryPath(normalizedPathname)) {
    return next();
  }

  const locale = resolveAutomaticSiteLocale(
    context.cookies.get(LOCALE_PREFERENCE_COOKIE)?.value,
    context.request.cf?.country,
    SITE_LOCALES,
    DEFAULT_SITE_LOCALE,
  );

  if (locale !== DEFAULT_SITE_LOCALE) {
    const location = `${localizePath(normalizedPathname, locale)}${context.url.search}`;
    const redirect = context.redirect(location, 302);
    redirect.headers.set("Cache-Control", "private, no-store");
    return redirect;
  }

  // These entry URLs are negotiated per visitor; don't cache an English
  // response and mistakenly serve it to a visitor from another country.
  const response = await next();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
});
