/**
 * Public taxonomy-term query capability.
 * index.ts is a manifest only; implementation stays in term.ts.
 */
export { loadTerm, loadTermLocaleVariants, loadMappedTermVariants } from "./term";
export type { TermLocaleVariant, MappedTermVariant } from "./term";
export type { TermResult } from "./term";
