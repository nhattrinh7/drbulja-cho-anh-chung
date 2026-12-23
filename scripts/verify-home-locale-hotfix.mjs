/** Regression for the localized Home menu and homepage Research data.
 * Runs actual TS policy and the route's fallback block with mocked EmDash I/O.
 * Does not replace an Astro build or a deployed-site check.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { loadConfiguredI18n } from "./i18n-config.mjs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const { locales: enabled, defaultLocale } = loadConfiguredI18n(root);
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
function loadTS(path, deps = {}) {
  const compiled = ts.transpileModule(read(path), {
    fileName: path,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  runInNewContext(compiled, { module, exports: module.exports, URL, require(name) {
    assert(Object.hasOwn(deps, name), `Unexpected import ${name}`);
    return deps[name];
  } }, { filename: path });
  return module.exports;
}
const config = "src/site/config/";
const policy = loadTS(`${config}url-policy.ts`, {
  "astro:i18n": { getRelativeLocaleUrl: (locale, path) =>
    `${locale === defaultLocale ? "" : `/${locale}`}${path ? `/${path}` : ""}` || "/" },
  "./locale": { DEFAULT_SITE_LOCALE: defaultLocale, SITE_LOCALES: enabled },
});
const messages = loadTS(`${config}messages.ts`);
const { preparePrimaryNavigation } = loadTS(`${config}primary-navigation.ts`, {
  "./url-policy": policy,
  "./messages": messages,
  "./primary-navigation-reconcile": loadTS(`${config}primary-navigation-reconcile.ts`),
});
// Fixture slugs are deliberately different from English. The Japanese/Korean/
// Chinese cases additionally exercise encoded and decoded Unicode URLs.
const fixtures = {
  en: ["home", "researches"], fr: ["accueil", "recherches"],
  de: ["startseite", "forschung"], es: ["inicio", "investigaciones"],
  ja: ["ホーム", "研究"], ko: ["홈", "연구"], zh: ["首页", "研究"],
};

// Execute the actual route-local fallback, without duplicating its logic here.
const route = read("src/pages/index.astro");
const start = route.indexOf("const researchCategorySlug =");
const end = route.indexOf("// Older published D1 Home entries", start);
assert(start >= 0 && end > start, "Research fallback block missing");
const fallback = route.slice(start, end);
const runFallback = runInNewContext(`async ({ locale, DEFAULT_SITE_LOCALE, categoryNavigationResult, researchEntries, loadListing, Astro, toResearchVisual, toView }) => { ${fallback}\nreturn researchEntries; }`, { console });

for (const locale of enabled) {
  const [homeSlug, categorySlug] = fixtures[locale];
  const canonical = policy.homeHref(locale);
  const homeDetail = policy.translationHref("pages", homeSlug, locale);
  const about = { label: "About record", url: policy.translationHref("pages", "about-record", locale) };
  const external = { label: "External", url: "https://example.org/home" };
  for (const href of [homeDetail, decodeURI(homeDetail), `${homeDetail}/`, policy.translationHref("pages", "home", locale), canonical]) {
    const menu = [{ label: "Custom homepage label", url: href }, about, external];
    const result = preparePrimaryNavigation(menu, locale, homeSlug);
    assert.equal(result.items.find(item => item.label === menu[0].label)?.url, canonical, `${locale}: homepage identity`);
    assert.equal(result.items.find(item => item.label === about.label)?.url, about.url);
    assert.equal(result.items.find(item => item.label === external.label)?.url, external.url);
  }
  const homeLabel = messages.getSiteMessages(locale).shell.home;
  assert.equal(preparePrimaryNavigation([{ label: homeLabel, url: policy.translationHref("pages", "outdated-slug", locale) }], locale).items[0].url, canonical, `${locale}: Home label fallback`);
  if (locale !== defaultLocale) assert.equal(preparePrimaryNavigation([], locale).items.length, 0, `${locale}: no fallback menu`);

  let called = 0;
  let cacheHints = 0;
  const fixture = {
    locale, DEFAULT_SITE_LOCALE: defaultLocale,
    categoryNavigationResult: { items: locale === defaultLocale ? [] : [{ source: { slug: "researches" }, target: { slug: categorySlug } }] },
    researchEntries: [],
    loadListing: async (collection, query) => {
      called++;
      assert.equal(collection, "posts");
      assert.equal(query.locale, locale);
      assert.equal(query.where.category, categorySlug, `${locale}: use translated term slug`);
      assert.equal(query.limit, 5);
      return { entries: [{ data: { title: `Research ${locale}`, content: [] } }], cacheHint: {} };
    },
    Astro: { cache: { enabled: true, set: () => cacheHints++ } },
    toView: (_collection, entry) => entry,
    toResearchVisual: (entry) => entry,
  };
  const entries = await runFallback(fixture);
  assert.equal(entries[0].data.title, `Research ${locale}`);
  assert.equal(called, 1);
  assert.equal(cacheHints, 1);
  const curated = [{ title: "Curated entry" }];
  assert.equal(await runFallback({ ...fixture, researchEntries: curated }), curated, "Preserve existing curated selection");
  assert.equal(called, 1);
  if (locale !== defaultLocale) {
    assert.equal((await runFallback({ ...fixture, categoryNavigationResult: { items: [] } })).length, 0, "Missing translated category must not query English");
    assert.equal(called, 1);
  }
  console.log(`PASS ${locale}: canonical Home menu, localized Research fallback`);
}
const base = read("src/layouts/Base.astro");
assert.match(base, /preparePrimaryNavigation\(localizeMenuItems\(primaryMenu\?\.items\), locale, homeTranslationSlug\)/);
assert.match(base, /homeHref=\{homeHref\(locale\)\}/);
console.log(`Home locale regression PASS (${enabled.length} locales; mocked I/O)`);
