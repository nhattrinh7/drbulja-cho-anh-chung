/**
 * Resolve an EmDash media-like value to a URL usable by presentation.
 *
 * Compatibility boundary: `/_emdash/api/media/file/` is EmDash-specific knowledge.
 * Keep this route isolated here and re-verify it whenever the EmDash Compatibility Set changes.
 * The helper stays pure: no query and no Astro dependency. When `origin` is omitted,
 * internal media references remain relative so components can render them.
 *
 * This adapter intentionally accepts both current EmDash media values and migration-time
 * Portable Text shapes such as `{ asset: { $media: { url, ... } } }`.
 */
export function resolveMediaUrl(
	image: unknown,
	origin = "",
): string | undefined {
	if (typeof image === "string" && image.trim()) {
		return resolveDirectUrl(image.trim(), origin);
	}
	if (!image || typeof image !== "object") return undefined;

	const value = image as Record<string, unknown>;

	// Migration-time Portable Text images wrap their media payload in asset.$media.
	const asset = asRecord(value.asset);
	const seededMedia = asRecord(asset?.$media);
	for (const nested of [seededMedia, asset]) {
		if (!nested) continue;
		const resolved = resolveMediaUrl(nested, origin);
		if (resolved) return resolved;
	}

	for (const key of ["url", "src"] as const) {
		const direct = asNonEmptyString(value[key]);
		if (direct) return resolveDirectUrl(direct, origin);
	}

	const meta = asRecord(value.meta);
	const storageKey =
		asNonEmptyString(meta?.storageKey) ??
		asNonEmptyString(value.storageKey) ??
		asNonEmptyString(value.id) ??
		asNonEmptyString(value._ref);

	if (!storageKey) return undefined;

	const path = `/_emdash/api/media/file/${encodeURIComponent(storageKey)}`;
	return origin ? `${origin}${path}` : path;
}

function resolveDirectUrl(value: string, origin: string): string {
	if (/^https?:\/\//i.test(value) || value.startsWith("data:") || value.startsWith("blob:")) {
		return value;
	}
	return origin ? `${origin}${value.startsWith("/") ? "" : "/"}${value}` : value;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
	return value && typeof value === "object" && !Array.isArray(value)
		? (value as Record<string, unknown>)
		: undefined;
}

function asNonEmptyString(value: unknown): string | undefined {
	return typeof value === "string" && value.trim() ? value.trim() : undefined;
}
