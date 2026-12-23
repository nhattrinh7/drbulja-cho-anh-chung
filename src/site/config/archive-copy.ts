import type { PortableTextBlock } from "emdash";

/**
 * Extract the three editorial lines stored in EmDash archive Sections.
 * The section itself remains the CMS owner; this helper only prepares text for presentation.
 */
export function archiveCopyFromSection(
  content: PortableTextBlock[] | null | undefined,
): { title?: string; intro?: string; meta?: string } {
  const lines = (content ?? []).flatMap((block) => {
    if (!block || typeof block !== "object" || block._type !== "block") return [];
    const blockRecord = block as unknown as { children?: unknown[] };
    const children = Array.isArray(blockRecord.children) ? blockRecord.children : [];
    const text = children
      .map((child) => {
        if (!child || typeof child !== "object") return "";
        const value = (child as { text?: unknown }).text;
        return typeof value === "string" ? value : "";
      })
      .join("")
      .trim();
    return text ? [text] : [];
  });

  return { title: lines[0], intro: lines[1], meta: lines[2] };
}
