/** Repeatable GeoIP/cookie regression checks. Uses the already pinned TS dev dependency. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const source = readFileSync(
  fileURLToPath(new URL("../src/site/config/geo-locale.ts", import.meta.url)),
  "utf8",
);
const compiled = ts.transpileModule(source, {
  fileName: "geo-locale.ts",
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(compiled.outputText).toString("base64")}`;
const { countryPreferredLocale, resolveAutomaticSiteLocale, LOCALE_PREFERENCE_COOKIE } = await import(moduleUrl);
const enabled = ["en", "fr", "de", "es", "ja", "ko", "zh"];

assert.equal(LOCALE_PREFERENCE_COOKIE, "drbulja_locale");
const cases = {
  ES: "es", MX: "es", AR: "es", CO: "es", GQ: "es", PR: "es",
  FR: "fr", SN: "fr", CD: "fr", CI: "fr", CM: "fr",
  DE: "de", AT: "de", LI: "de",
  JP: "ja", KR: "ko", KP: "ko", CN: "zh",
  VN: null, US: null, BR: null, CA: null, CH: null, BE: null,
  SG: null, TW: null, HK: null, MO: null, MA: null, DZ: null, TN: null,
  ZZ: null, XX: null,
};
for (const [country, expected] of Object.entries(cases)) {
  assert.equal(countryPreferredLocale(country), expected, `country ${country}`);
}
assert.equal(countryPreferredLocale(null), null);
assert.equal(countryPreferredLocale(" jp "), "ja");

// Manual preference always beats country, including an explicit English choice.
for (const locale of enabled) {
  assert.equal(resolveAutomaticSiteLocale(locale, "JP", enabled, "en"), locale);
}
assert.equal(resolveAutomaticSiteLocale("ru", "FR", enabled, "en"), "fr");
assert.equal(resolveAutomaticSiteLocale(null, "BR", enabled, "en"), "en");
assert.equal(resolveAutomaticSiteLocale(null, undefined, enabled, "en"), "en");
assert.equal(resolveAutomaticSiteLocale("fr", "JP", ["en", "ja"], "en"), "ja");

console.log(`Auto locale verification PASS (${Object.keys(cases).length} country cases + preference/fallback cases)`);

// Exercise the real URL policy and middleware with an in-memory Astro/Worker
// context. This is not a substitute for a deployed Cloudflare smoke test.
const { runInNewContext } = await import("node:vm");
function loadTypeScript(sourcePath, dependencies) {
  const js = ts.transpileModule(readFileSync(fileURLToPath(new URL(sourcePath, import.meta.url)), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  runInNewContext(js, {
    module,
    exports: module.exports,
    require: (name) => {
      if (!Object.hasOwn(dependencies, name)) throw new Error(`Unknown import: ${name}`);
      return dependencies[name];
    },
  }, { filename: sourcePath });
  return module.exports;
}

const urlPolicy = loadTypeScript("../src/site/config/url-policy.ts", {
  "astro:i18n": {
    getRelativeLocaleUrl: (locale, path) =>
      `${locale === "en" ? "" : `/${locale}`}${path ? `/${path}` : ""}` || "/",
  },
  "./locale": { SITE_LOCALES: enabled, DEFAULT_SITE_LOCALE: "en" },
});

const { onRequest } = loadTypeScript("../src/middleware.ts", {
  "astro:middleware": { defineMiddleware: (callback) => callback },
  "@site/config/geo-locale": {
    resolveAutomaticSiteLocale,
    LOCALE_PREFERENCE_COOKIE,
  },
  "@site/config/locale": { SITE_LOCALES: enabled, DEFAULT_SITE_LOCALE: "en" },
  "@site/config/url-policy": urlPolicy,
});

async function simulate(path, country, preference, method = "GET", origin = undefined) {
  const url = new URL(`https://drbulja.com${path}`);
  let nextCalled = false;
  let rewriteTarget;
  const response = await onRequest({
    url,
    originPathname: origin ?? url.pathname,
    request: { method, cf: country ? { country } : undefined },
    cookies: {
      get: (name) => name === LOCALE_PREFERENCE_COOKIE && preference
        ? { value: preference }
        : undefined,
    },
    redirect: (to, status) => new Response(null, {
      status,
      headers: { Location: to },
    }),
    rewrite: (to) => {
      rewriteTarget = to;
      return new Response("rewritten page", { status: 200 });
    },
  }, () => {
    nextCalled = true;
    return new Response("existing page", { status: 200 });
  });
  return { response, nextCalled, rewriteTarget };
}

const redirectCases = [
  ["/", "FR", undefined, "/fr"],
  ["/?utm_source=test", "JP", undefined, "/ja?utm_source=test"],
  ["/products/", "MX", undefined, "/es/products"],
  ["/services", "CN", undefined, "/zh/services"],
  ["/search?q=antenna", "DE", undefined, "/de/search?q=antenna"],
  ["/contact", "JP", undefined, "/ja/contact"],
  ["/", "FR", "ko", "/ko"],
];
for (const [path, country, preference, target] of redirectCases) {
  const { response, nextCalled } = await simulate(path, country, preference);
  assert.equal(response.status, 302, path);
  assert.equal(response.headers.get("location"), target, path);
  assert.equal(response.headers.get("cache-control"), "private, no-store", path);
  assert.equal(nextCalled, false, path);
}

const preservedCases = [
  ["/", "FR", "en"], // Manual English beats French GeoIP.
  ["/", "VN", undefined],
  ["/fr", "JP", "en"], // Explicit URL always wins.
  ["/fr/about", "JP", "en"],
  ["/fr/products", "MX", undefined],
  ["/products/detail-slug", "JP", undefined],
  ["/category/researches", "JP", undefined],
  ["/rss.xml", "FR", undefined],
  ["/search.json?q=test", "FR", undefined],
  ["/api/chat", "FR", undefined],
];
for (const [path, country, preference] of preservedCases) {
  const { response, nextCalled } = await simulate(path, country, preference);
  assert.equal(response.status, 200, path);
  assert.equal(nextCalled, true, path);
}
assert.equal((await simulate("/", "FR", undefined, "POST")).response.status, 200);
// Preserve all five publicly-linked WordPress category archives and their
// pagination/feed compatibility, removed accidentally by the v14.6 change.
for (const name of ["researches", "workshops", "patents", "tutorials", "solutions"]) {
  const source = `/${name}/?src=test`;
  const { response, rewriteTarget, nextCalled } = await simulate(source, "JP", undefined);
  assert.equal(response.status, 200, source);
  assert.equal(rewriteTarget, `/category/${name}?src=test`, source);
  assert.equal(nextCalled, false, source);
}
for (const [source, target] of [
  ["/feed/", "/rss.xml"],
  ["/researches/page/2/", "/researches/"],
  ["/tutorials/page/9/?ref=legacy", "/tutorials/?ref=legacy"],
]) {
  const { response, rewriteTarget } = await simulate(source, "JP", undefined);
  assert.equal(response.status, 308, source);
  assert.equal(response.headers.get("location"), target, source);
  assert.equal(rewriteTarget, undefined, source);
}

// Astro.rewrite() can trigger a second middleware rendering pass, with the
// original localized URL preserved in originPathname. This must NOT result in
// a redirect back to the localized URL (a self-redirect loop).
for (const locale of ["ja", "ko", "zh", "fr", "de", "es"]) {
  for (const path of ["/", "/products", "/services", "/contact", "/search"]) {
    const { response, nextCalled } = await simulate(path, "JP", undefined, "GET", `/${locale}${path === "/" ? "" : path}`);
    assert.equal(response.status, 200, `${locale} internal rewrite ${path}`);
    assert.equal(nextCalled, true, `${locale} internal rewrite ${path}`);
  }
}

// CJK paths may be passed through decoded or encoded by different URL
// layers. Both representations must compare equal to prevent endless 308s.
for (const [locale, slug] of [
  ["ja", "研究"], ["ja", "チュートリアル"],
  ["ko", "연구"], ["ko", "워크숍"],
  ["zh", "研究"], ["zh", "解决方案"],
]) {
  const canonical = `/${locale}/category/${encodeURIComponent(slug)}`;
  assert.equal(urlPolicy.isCanonicalPublicPath(`/${locale}/category/${slug}`, canonical), true, canonical);
  assert.equal(urlPolicy.isCanonicalPublicPath(`${canonical}/`, canonical), true, canonical);
  assert.equal(urlPolicy.isCanonicalPublicPath(canonical.toLowerCase().replace(`/${locale}/category/`, `/${locale}/category/`), canonical), true, canonical);
}
assert.equal(urlPolicy.isCanonicalPublicPath("/ja/category/研究", "/ja/category/特許"), false);
assert.equal(urlPolicy.isCanonicalPublicPath("/products", "/services"), false);
assert.equal(urlPolicy.isCanonicalPublicPath("/ja/products", "/products"), false);
assert.equal(urlPolicy.isCanonicalPublicPath("/ja/posts/%E0%A4%A", "/ja/posts/ok"), false); // malformed percent escape

console.log(`Middleware verification PASS (${redirectCases.length} GeoIP redirects, ${preservedCases.length} preserved routes, 5 legacy rewrites, 3 legacy redirects, 30 rewritten-path checks, 6 CJK canonical checks + POST)`);
