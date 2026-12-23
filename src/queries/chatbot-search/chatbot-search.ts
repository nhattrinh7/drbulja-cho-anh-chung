export interface ChatSearchChunk {
	id: number;
	documentId: number;
	chunkIndex: number;
	sourceType: string;
	sourceId: string;
	locale: string;
	title: string;
	heading: string;
	content: string;
	url: string;
	rank: number;
}

interface SearchRow {
	id: number;
	document_id: number;
	chunk_index: number;
	source_type: string;
	source_id: string;
	locale: string;
	title: string;
	heading: string;
	content: string;
	url: string;
	rank: number;
}

const STOP_WORDS: Readonly<Record<string, ReadonlySet<string>>> = {
	en: new Set([
		"a", "an", "and", "are", "as", "at", "be", "been", "being", "but", "by",
		"can", "could", "did", "do", "does", "for", "from", "had", "has", "have",
		"he", "her", "hers", "him", "his", "how", "i", "if", "in", "into", "is",
		"it", "its", "me", "my", "of", "on", "or", "our", "ours", "she", "so",
		"that", "the", "their", "theirs", "them", "there", "these", "they", "this",
		"those", "to", "us", "was", "we", "were", "what", "when", "where", "which",
		"who", "why", "will", "with", "would", "you", "your", "yours",
	]),
	fr: new Set([
		"a", "ai", "au", "aux", "avec", "ce", "ces", "cet", "cette", "comment", "dans",
		"de", "des", "du", "elle", "elles", "en", "est", "et", "eux", "il", "ils", "je",
		"la", "le", "les", "leur", "leurs", "lui", "ma", "mes", "moi", "mon", "ne", "nous",
		"où", "ou", "par", "pas", "peut", "peux", "pour", "pourquoi", "qu", "que", "quel",
		"quelle", "quelles", "quels", "qui", "quoi", "sa", "sans", "se", "ses", "son", "sont",
		"sur", "ta", "tes", "toi", "ton", "tu", "un", "une", "vous", "votre", "vos",
	]),
	de: new Set([
		"aber", "als", "am", "an", "auf", "aus", "bei", "das", "dem", "den", "der", "des",
		"die", "dies", "diese", "diesem", "diesen", "dieser", "dieses", "du", "ein", "eine",
		"einem", "einen", "einer", "eines", "er", "es", "für", "hat", "haben", "ich", "im",
		"in", "ist", "kann", "können", "mit", "nicht", "oder", "sein", "seine", "sind", "sie",
		"über", "und", "von", "war", "waren", "was", "welche", "welchem", "welchen", "welcher",
		"welches", "wer", "wie", "wir", "wo", "warum", "zu", "zum", "zur",
	]),
	es: new Set([
		"a", "al", "algo", "como", "cómo", "con", "cual", "cuál", "cuales", "cuáles", "cuando",
		"cuándo", "de", "del", "donde", "dónde", "el", "ella", "ellas", "ellos", "en", "es",
		"esta", "estas", "este", "estos", "la", "las", "lo", "los", "me", "mi", "mis", "no",
		"o", "para", "pero", "por", "porque", "porqué", "que", "qué", "quien", "quién", "se",
		"sin", "sobre", "son", "su", "sus", "te", "tu", "tus", "un", "una", "unos", "unas",
		"usted", "ustedes", "y", "yo",
	]),
	ko: new Set([
		"그", "그리고", "그것", "그럼", "나는", "내", "누가", "무엇", "무슨", "어떤", "어떻게",
		"어디", "언제", "왜", "이", "이것", "저", "저것", "좀", "또", "또한", "해당",
	]),
};

const CJK_STOP_WORDS: Readonly<Record<"ja" | "zh", ReadonlySet<string>>> = {
	ja: new Set([
		"あの", "あれ", "か", "が", "から", "ください", "これ", "この", "し", "して", "その", "それ",
		"た", "だ", "です", "でした", "では", "と", "とは", "どの", "どんな", "どう", "なぜ", "に",
		"について", "の", "は", "へ", "ます", "ました", "ません", "まで", "も", "や", "よう", "より",
		"何", "なに", "を", "て", "つい",
	]),
	zh: new Set([
		"为什么", "什么", "介绍", "以及", "可以", "哪些", "哪个", "如何", "怎么", "怎样", "是", "有",
		"的", "了", "吗", "呢", "请", "请问", "一下", "和", "与", "或", "能", "能够", "这个", "那个",
		"这些", "那些",
	]),
};

const SITE_NAME_TERMS = new Set(["dr", "bulja"]);
const WORD_FTS_LOCALES = new Set(["fr", "de", "es", "ko"]);
const MAX_QUERY_TERMS = 10;
const RETRIEVAL_TOP_K = 20;

function normalizeForComparison(value: string): string {
	return value
		.toLocaleLowerCase()
		.normalize("NFKC")
		.replace(/[^\p{L}\p{N}]+/gu, " ")
		.replace(/\s+/g, " ")
		.trim();
}

function codePointLength(value: string): number {
	return [...value].length;
}

function dedupeAndLimit(terms: readonly string[]): string[] {
	const unique = [...new Set(terms.filter(Boolean))];
	return unique.slice(0, MAX_QUERY_TERMS);
}

function stripKoreanSuffix(term: string): string {
	const endings = [
		"습니까", "합니까", "합니다", "인가요", "하나요", "하는지", "해요", "나요",
		"께서", "에게", "에서", "으로", "부터", "까지", "보다", "처럼", "하고", "이며", "이고",
		"은", "는", "이", "가", "을", "를", "의", "에", "와", "과", "도", "만", "로",
	];

	for (const ending of endings) {
		if (term.endsWith(ending) && codePointLength(term) - codePointLength(ending) >= 2) {
			return term.slice(0, -ending.length);
		}
	}
	return term;
}

function extractWordSearchTerms(question: string, locale: string): string[] {
	const stopWords = STOP_WORDS[locale] ?? new Set<string>();
	const rawTerms = normalizeForComparison(question)
		.split(" ")
		.filter((term) => term.length > 1)
		.filter((term) => !stopWords.has(term));

	const expanded = locale === "ko"
		? rawTerms.flatMap((term) => {
			const stripped = stripKoreanSuffix(term);
			return stripped !== term ? [term, stripped] : [term];
		})
		: rawTerms;

	const withoutBrand = expanded.filter((term) => {
		if (SITE_NAME_TERMS.has(term)) return false;
		return locale !== "ko" || !SITE_NAME_TERMS.has(stripKoreanSuffix(term));
	});
	const selected = withoutBrand.length > 0 ? withoutBrand : expanded;
	return dedupeAndLimit(selected);
}

function extractCjkSearchTerms(question: string, locale: "ja" | "zh"): string[] {
	const stopWords = CJK_STOP_WORDS[locale];
	const segmenter = new Intl.Segmenter(locale, { granularity: "word" });
	const terms: string[] = [];
	let cjkGroup = "";

	const flushCjkGroup = () => {
		const normalized = normalizeForComparison(cjkGroup).replaceAll(" ", "");
		if (normalized) terms.push(normalized);
		cjkGroup = "";
	};

	for (const part of segmenter.segment(question.normalize("NFKC"))) {
		if (!part.isWordLike) {
			flushCjkGroup();
			continue;
		}

		const token = normalizeForComparison(part.segment).replaceAll(" ", "");
		if (!token) continue;
		if (stopWords.has(token)) {
			flushCjkGroup();
			continue;
		}

		const containsCjk = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(token);
		if (containsCjk) {
			cjkGroup += token;
			continue;
		}

		flushCjkGroup();
		if (token.length > 1) terms.push(token);
	}
	flushCjkGroup();

	const withoutBrand = terms.filter((term) => !SITE_NAME_TERMS.has(term));
	const selected = withoutBrand.length > 0 ? withoutBrand : terms;
	return dedupeAndLimit(selected);
}

/**
 * Pure lexical FTS5 query preparation. The chat API may optionally resolve a
 * context-dependent follow-up into a standalone question before calling this
 * capability, but this query layer never calls an LLM or generates free-form SQL.
 *
 * - en/fr/de/es/ko use word-oriented preparation.
 * - ja/zh use Intl.Segmenter to recover meaningful CJK groups before querying
 *   the trigram index (with a substring fallback for terms under 3 code points).
 */
export function extractSearchTerms(question: string, locale: string): string[] {
	if (locale === "ja" || locale === "zh") {
		return extractCjkSearchTerms(question, locale);
	}
	return extractWordSearchTerms(question, locale);
}

export function buildSafeFtsQuery(terms: readonly string[]): string {
	return terms
		.map((term) => `"${term.replaceAll('"', '""')}"`)
		.join(" OR ");
}

async function tableExists(db: D1Database, name: string): Promise<boolean> {
	const row = await db
		.prepare(
			"SELECT 1 AS present FROM sqlite_master WHERE type='table' AND name=? LIMIT 1",
		)
		.bind(name)
		.first<{ present: number }>();
	return row?.present === 1;
}

async function retrieveChunkRowsFromPorterFts(
	db: D1Database,
	ftsQuery: string,
	locale: string,
): Promise<SearchRow[]> {
	const result = await db
		.prepare(`
			SELECT
				c.id,
				c.document_id,
				c.chunk_index,
				d.source_type,
				d.source_id,
				d.locale,
				c.title,
				c.heading,
				c.content,
				d.url,
				bm25(search_fts, 6.0, 3.0, 1.0) AS rank
			FROM search_fts
			JOIN search_chunks AS c ON c.id = search_fts.rowid
			JOIN search_documents AS d ON d.id = c.document_id
			WHERE search_fts MATCH ?
				AND d.locale = ?
			ORDER BY bm25(search_fts, 6.0, 3.0, 1.0)
			LIMIT ${RETRIEVAL_TOP_K}
		`)
		.bind(ftsQuery, locale)
		.all<SearchRow>();
	return result.results ?? [];
}

async function retrieveChunkRowsFromWordFts(
	db: D1Database,
	ftsQuery: string,
	locale: string,
): Promise<SearchRow[]> {
	const result = await db
		.prepare(`
			SELECT
				c.id,
				c.document_id,
				c.chunk_index,
				d.source_type,
				d.source_id,
				d.locale,
				c.title,
				c.heading,
				c.content,
				d.url,
				bm25(search_fts_word, 6.0, 3.0, 1.0) AS rank
			FROM search_fts_word
			JOIN search_chunks AS c ON c.id = search_fts_word.rowid
			JOIN search_documents AS d ON d.id = c.document_id
			WHERE search_fts_word MATCH ?
				AND d.locale = ?
			ORDER BY bm25(search_fts_word, 6.0, 3.0, 1.0)
			LIMIT ${RETRIEVAL_TOP_K}
		`)
		.bind(ftsQuery, locale)
		.all<SearchRow>();
	return result.results ?? [];
}

async function retrieveChunkRowsFromCjkFts(
	db: D1Database,
	terms: readonly string[],
	locale: string,
): Promise<SearchRow[]> {
	const ftsQuery = buildSafeFtsQuery(terms);
	const result = await db
		.prepare(`
			SELECT
				c.id,
				c.document_id,
				c.chunk_index,
				d.source_type,
				d.source_id,
				d.locale,
				c.title,
				c.heading,
				c.content,
				d.url,
				bm25(search_fts_cjk, 6.0, 3.0, 1.0) AS rank
			FROM search_fts_cjk
			JOIN search_chunks AS c ON c.id = search_fts_cjk.rowid
			JOIN search_documents AS d ON d.id = c.document_id
			WHERE search_fts_cjk MATCH ?
				AND d.locale = ?
			ORDER BY bm25(search_fts_cjk, 6.0, 3.0, 1.0)
			LIMIT ${RETRIEVAL_TOP_K}
		`)
		.bind(ftsQuery, locale)
		.all<SearchRow>();
	return result.results ?? [];
}

async function retrieveChunkRowsBySubstring(
	db: D1Database,
	terms: readonly string[],
	locale: string,
): Promise<SearchRow[]> {
	if (terms.length === 0) return [];

	const scoreExpression = terms
		.map(
			() =>
				"(CASE WHEN instr(lower(c.title), lower(?)) > 0 THEN 6 ELSE 0 END + " +
				"CASE WHEN instr(lower(c.heading), lower(?)) > 0 THEN 3 ELSE 0 END + " +
				"CASE WHEN instr(lower(c.content), lower(?)) > 0 THEN 1 ELSE 0 END)",
		)
		.join(" + ");
	const termBindings = terms.flatMap((term) => [term, term, term]);

	const result = await db
		.prepare(`
			WITH scored AS (
				SELECT
					c.id,
					c.document_id,
					c.chunk_index,
					d.source_type,
					d.source_id,
					d.locale,
					c.title,
					c.heading,
					c.content,
					d.url,
					(${scoreExpression}) AS match_score
				FROM search_chunks AS c
				JOIN search_documents AS d ON d.id = c.document_id
				WHERE d.locale = ?
			)
			SELECT
				id,
				document_id,
				chunk_index,
				source_type,
				source_id,
				locale,
				title,
				heading,
				content,
				url,
				(1000.0 - match_score) AS rank
			FROM scored
			WHERE match_score > 0
			ORDER BY match_score DESC, id ASC
			LIMIT ${RETRIEVAL_TOP_K}
		`)
		.bind(...termBindings, locale)
		.all<SearchRow>();
	return result.results ?? [];
}

async function retrieveLegacyRowsBySubstring(
	db: D1Database,
	terms: readonly string[],
	locale: string,
): Promise<SearchRow[]> {
	if (terms.length === 0) return [];

	const scoreExpression = terms
		.map(
			() =>
				"(CASE WHEN instr(lower(d.title), lower(?)) > 0 THEN 6 ELSE 0 END + " +
				"CASE WHEN instr(lower(d.content), lower(?)) > 0 THEN 1 ELSE 0 END)",
		)
		.join(" + ");
	const termBindings = terms.flatMap((term) => [term, term]);

	const result = await db
		.prepare(`
			WITH scored AS (
				SELECT
					d.id,
					d.id AS document_id,
					0 AS chunk_index,
					d.source_type,
					d.source_id,
					d.locale,
					d.title,
					'' AS heading,
					d.content,
					d.url,
					(${scoreExpression}) AS match_score
				FROM search_documents AS d
				WHERE d.locale = ?
			)
			SELECT
				id,
				document_id,
				chunk_index,
				source_type,
				source_id,
				locale,
				title,
				heading,
				content,
				url,
				(1000.0 - match_score) AS rank
			FROM scored
			WHERE match_score > 0
			ORDER BY match_score DESC, id ASC
			LIMIT ${RETRIEVAL_TOP_K}
		`)
		.bind(...termBindings, locale)
		.all<SearchRow>();
	return result.results ?? [];
}

function mergeRows(primary: readonly SearchRow[], secondary: readonly SearchRow[]): SearchRow[] {
	const rows = new Map<number, SearchRow>();
	for (const row of [...primary, ...secondary]) {
		const existing = rows.get(row.id);
		if (!existing || row.rank < existing.rank) rows.set(row.id, row);
	}
	return [...rows.values()]
		.sort((a, b) => a.rank - b.rank || a.id - b.id)
		.slice(0, RETRIEVAL_TOP_K);
}

async function retrieveCjkChunkRows(
	db: D1Database,
	terms: readonly string[],
	locale: string,
): Promise<SearchRow[]> {
	const cjkIndexExists = await tableExists(db, "search_fts_cjk");
	const trigramTerms = terms.filter((term) => codePointLength(term) >= 3);
	const shortTerms = terms.filter((term) => codePointLength(term) < 3);

	let ftsRows: SearchRow[] = [];
	if (cjkIndexExists && trigramTerms.length > 0) {
		ftsRows = await retrieveChunkRowsFromCjkFts(db, trigramTerms, locale);
	}

	// FTS5 trigram cannot match terms shorter than 3 Unicode code points. Use a
	// bounded substring scan for those terms, and also as a safe pre-migration
	// fallback when the CJK index has not been created yet.
	const substringTerms = cjkIndexExists ? shortTerms : terms;
	const substringRows = substringTerms.length > 0
		? await retrieveChunkRowsBySubstring(db, substringTerms, locale)
		: [];

	return mergeRows(ftsRows, substringRows);
}

export async function retrieveChatChunks(
	db: D1Database,
	question: string,
	locale: string,
): Promise<{ terms: string[]; chunks: ChatSearchChunk[] }> {
	const terms = extractSearchTerms(question, locale);
	if (terms.length === 0) return { terms, chunks: [] };

	const chunkSchema = await tableExists(db, "search_chunks");
	let rows: SearchRow[];

	if (chunkSchema) {
		if (locale === "ja" || locale === "zh") {
			rows = await retrieveCjkChunkRows(db, terms, locale);
		} else {
			const ftsQuery = buildSafeFtsQuery(terms);
			const wordIndexExists = WORD_FTS_LOCALES.has(locale)
				? await tableExists(db, "search_fts_word")
				: false;
			rows = wordIndexExists
				? await retrieveChunkRowsFromWordFts(db, ftsQuery, locale)
				: await retrieveChunkRowsFromPorterFts(db, ftsQuery, locale);
		}
	} else if (locale === "ja" || locale === "zh") {
		// Safe code-first deployment: before the chunk/CJK migration exists,
		// localized CJK retrieval falls back to bounded substring matching.
		rows = await retrieveLegacyRowsBySubstring(db, terms, locale);
	} else {
		// Transition safety: the legacy v12 schema indexes whole documents in the
		// original porter FTS table. This keeps code-first deployment possible.
		const ftsQuery = buildSafeFtsQuery(terms);
		const legacyResult = await db
			.prepare(`
				SELECT
					d.id,
					d.id AS document_id,
					0 AS chunk_index,
					d.source_type,
					d.source_id,
					d.locale,
					d.title,
					'' AS heading,
					d.content,
					d.url,
					bm25(search_fts, 6.0, 1.0) AS rank
				FROM search_fts
				JOIN search_documents AS d ON d.id = search_fts.rowid
				WHERE search_fts MATCH ?
					AND d.locale = ?
				ORDER BY bm25(search_fts, 6.0, 1.0)
				LIMIT ${RETRIEVAL_TOP_K}
			`)
			.bind(ftsQuery, locale)
			.all<SearchRow>();
		rows = legacyResult.results ?? [];
	}

	// RETRIEVAL_TOP_K is the only retrieval cap. Each retrieval strategy
	// (Porter, word-oriented unicode61, CJK trigram/substring, or legacy
	// fallback) already returns rows in its retrieval ranking order. Do not
	// apply a second heuristic relevance filter or truncate chunk content here.
	const ranked = rows.map((row) => ({
		id: row.id,
		documentId: row.document_id,
		chunkIndex: row.chunk_index,
		sourceType: row.source_type,
		sourceId: row.source_id,
		locale: row.locale,
		title: row.title,
		heading: row.heading,
		content: row.content,
		url: row.url,
		rank: row.rank,
	}));

	return { terms, chunks: ranked };
}
