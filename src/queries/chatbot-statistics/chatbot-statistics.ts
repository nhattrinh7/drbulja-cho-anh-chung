export type ChatStatisticSourceType = "pages" | "posts" | "products" | "services";

export interface ChatStatisticTaxonomyCandidate {
	name: string;
	slug: string;
	label: string;
	translationGroup: string;
}

export interface ChatStatisticCountFilter {
	locale: string;
	sourceType: ChatStatisticSourceType | null;
	taxonomyName?: string | null;
	taxonomyTranslationGroup?: string | null;
}

export interface ChatStatisticCountResult {
	total: number;
}

interface TaxonomyRow {
	name: string;
	slug: string;
	label: string;
	translation_group: string | null;
	id: string;
}

const SOURCE_TAXONOMIES: Readonly<Record<ChatStatisticSourceType, readonly string[]>> = {
	pages: [],
	posts: ["category", "tag"],
	products: ["type", "tag"],
	services: ["line", "tag"],
};

/**
 * Fixed COUNT template for all chatbot count/statistics questions.
 *
 * search_documents remains the public/searchable source of truth. Taxonomy
 * relations in EmDash can be attached to one translation sibling only, so the
 * source_entries CTE resolves the current localized document to every sibling
 * in its translation group before checking content_taxonomies.
 *
 * No LLM-generated SQL and no precomputed statistics table are used.
 */
const COUNT_STATISTIC_SQL = `
	WITH source_entries AS (
		SELECT 'pages' AS source_type, id, locale, translation_group FROM ec_pages
		UNION ALL
		SELECT 'posts', id, locale, translation_group FROM ec_posts
		UNION ALL
		SELECT 'products', id, locale, translation_group FROM ec_products
		UNION ALL
		SELECT 'services', id, locale, translation_group FROM ec_services
	)
	SELECT COUNT(DISTINCT d.source_id) AS total
	FROM search_documents AS d
	JOIN source_entries AS current_entry
		ON current_entry.source_type = d.source_type
		AND current_entry.id = d.source_id
	WHERE d.locale = ?
		AND (? IS NULL OR d.source_type = ?)
		AND (
			? IS NULL
			OR EXISTS (
				SELECT 1
				FROM source_entries AS sibling
				JOIN content_taxonomies AS ct
					ON ct.collection = d.source_type
					AND ct.entry_id = sibling.id
					AND ct.deleted_at IS NULL
				JOIN taxonomies AS linked_taxonomy
					ON linked_taxonomy.id = ct.taxonomy_id
				WHERE sibling.source_type = d.source_type
					AND coalesce(sibling.translation_group, sibling.id)
						= coalesce(current_entry.translation_group, current_entry.id)
					AND linked_taxonomy.name = ?
					AND coalesce(linked_taxonomy.translation_group, linked_taxonomy.id) = ?
			)
		)
`;

export async function listChatStatisticTaxonomies(
	db: D1Database,
	locale: string,
	sourceType: ChatStatisticSourceType | null,
): Promise<ChatStatisticTaxonomyCandidate[]> {
	const allowedNames = sourceType
		? SOURCE_TAXONOMIES[sourceType]
		: ["category", "type", "line", "tag"];
	if (allowedNames.length === 0) return [];

	const placeholders = allowedNames.map(() => "?").join(", ");
	const result = await db
		.prepare(`
			SELECT name, slug, label, translation_group, id
			FROM taxonomies
			WHERE locale = ?
				AND name IN (${placeholders})
			ORDER BY name, sort_order, label
		`)
		.bind(locale, ...allowedNames)
		.all<TaxonomyRow>();

	return (result.results ?? []).map((row) => ({
		name: row.name,
		slug: row.slug,
		label: row.label,
		translationGroup: row.translation_group || row.id,
	}));
}

export async function countChatStatisticEntries(
	db: D1Database,
	filter: ChatStatisticCountFilter,
): Promise<ChatStatisticCountResult> {
	const taxonomyName = filter.taxonomyName || null;
	const taxonomyIdentity = filter.taxonomyTranslationGroup || null;
	const sourceType = filter.sourceType || null;

	if ((taxonomyName && !taxonomyIdentity) || (!taxonomyName && taxonomyIdentity)) {
		throw new Error("Statistic taxonomy filter must provide both name and translation identity.");
	}

	const row = await db
		.prepare(COUNT_STATISTIC_SQL)
		.bind(
			filter.locale,
			sourceType,
			sourceType,
			taxonomyName,
			taxonomyName,
			taxonomyIdentity,
		)
		.first<{ total: number }>();

	return { total: Number(row?.total ?? 0) };
}
