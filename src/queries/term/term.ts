import { getTaxonomyTermsWithCacheHint, getTerm } from "emdash";
import type { CacheHint, TaxonomyTerm } from "emdash";

export interface LoadTermOptions {
  locale?: string;
}

export interface TermResult {
  term: TaxonomyTerm | null;
  cacheHint: CacheHint;
  error?: Error;
}

/**
 * Shared orchestration for taxonomy archive routes (category, tag, type).
 * The term lookup and taxonomy cache tag always use the same locale.
 */
export async function loadTerm(
  taxonomy: string,
  slug: string | null | undefined,
  options: LoadTermOptions = {},
): Promise<TermResult> {
  if (!slug) return { term: null, cacheHint: {} };

  const localeOptions = options.locale ? { locale: options.locale } : {};

  try {
    const [term, termList] = await Promise.all([
      getTerm(taxonomy, slug, {
        includeCounts: false,
        ...localeOptions,
      }),
      getTaxonomyTermsWithCacheHint(taxonomy, {
        includeCounts: false,
        ...localeOptions,
      }),
    ]);

    // `getTerm` follows EmDash's fallback chain. Public localized taxonomy
    // routes are strict: a missing locale variant must be a 404, never an
    // English term rendered under a secondary-locale URL.
    const exactTerm =
      options.locale && term?.locale !== options.locale ? null : term;

    return { term: exactTerm, cacheHint: termList.cacheHint };
  } catch (cause) {
    const error =
      cause instanceof Error
        ? cause
        : new Error(`Failed to load ${taxonomy} term`, { cause });

    return { term: null, cacheHint: {}, error };
  }
}


export interface TermLocaleVariant {
  id: string;
  locale: string;
  slug: string;
  label: string;
  translationGroup?: string | null;
}

function flattenTerms(terms: readonly TaxonomyTerm[]): TaxonomyTerm[] {
  return terms.flatMap((term) => [term, ...flattenTerms(term.children ?? [])]);
}

/**
 * Resolve exact-locale siblings for one taxonomy translation group.
 *
 * EmDash's public taxonomy SDK does not expose a direct "term translations"
 * call, so this query reads each requested locale's cached term list and joins
 * on `translationGroup`. It never guesses a translated slug.
 */
export async function loadTermLocaleVariants(
  taxonomy: string,
  translationGroup: string,
  locales: readonly string[],
): Promise<{ variants: TermLocaleVariant[]; cacheHints: CacheHint[]; error?: Error }> {
  try {
    const results = await Promise.all(
      locales.map(async (locale) => ({
        locale,
        result: await getTaxonomyTermsWithCacheHint(taxonomy, {
          includeCounts: false,
          locale,
        }),
      })),
    );

    const variants = results.flatMap(({ locale, result }) => {
      const term = flattenTerms(result.data).find(
        (candidate) => (candidate.translationGroup ?? candidate.id) === translationGroup && candidate.locale === locale,
      );
      if (!term) return [];
      return [{
        id: term.id,
        locale: term.locale,
        slug: term.slug,
        label: term.label,
        translationGroup: term.translationGroup,
      } satisfies TermLocaleVariant];
    });

    return { variants, cacheHints: results.map(({ result }) => result.cacheHint) };
  } catch (cause) {
    return {
      variants: [],
      cacheHints: [],
      error: cause instanceof Error ? cause : new Error(`Failed to resolve ${taxonomy} term translations`, { cause }),
    };
  }
}

export interface MappedTermVariant {
  source: TermLocaleVariant;
  target: TermLocaleVariant;
}

/**
 * Map known source-locale taxonomy slugs to exact target-locale siblings by
 * translation group. Useful for curated navigation that must preserve its
 * semantic targets while allowing every locale to own a different slug.
 */
export async function loadMappedTermVariants(
  taxonomy: string,
  sourceSlugs: readonly string[],
  sourceLocale: string,
  targetLocale: string,
): Promise<{ items: MappedTermVariant[]; cacheHints: CacheHint[]; error?: Error }> {
  try {
    const [sourceResult, targetResult] = await Promise.all([
      getTaxonomyTermsWithCacheHint(taxonomy, { includeCounts: false, locale: sourceLocale }),
      getTaxonomyTermsWithCacheHint(taxonomy, { includeCounts: false, locale: targetLocale }),
    ]);
    const sourceTerms = flattenTerms(sourceResult.data);
    const targetTerms = flattenTerms(targetResult.data);
    const targetByGroup = new Map(
      targetTerms.map((term) => [term.translationGroup ?? term.id, term]),
    );

    const items = sourceSlugs.flatMap((slug) => {
      const source = sourceTerms.find((term) => term.slug === slug && term.locale === sourceLocale);
      if (!source) return [];
      const group = source.translationGroup ?? source.id;
      const target = targetByGroup.get(group);
      if (!target || target.locale !== targetLocale) return [];
      return [{
        source: {
          id: source.id,
          locale: source.locale,
          slug: source.slug,
          label: source.label,
          translationGroup: source.translationGroup,
        },
        target: {
          id: target.id,
          locale: target.locale,
          slug: target.slug,
          label: target.label,
          translationGroup: target.translationGroup,
        },
      } satisfies MappedTermVariant];
    });

    return { items, cacheHints: [sourceResult.cacheHint, targetResult.cacheHint] };
  } catch (cause) {
    return {
      items: [],
      cacheHints: [],
      error: cause instanceof Error ? cause : new Error(`Failed to map ${taxonomy} term translations`, { cause }),
    };
  }
}
