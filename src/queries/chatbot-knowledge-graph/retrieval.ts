import type { ChatSearchChunk } from "@queries/chatbot-search";
import { normalizeGraphName } from "./extraction";

interface EntityRow { id: number; normalized_name: string }
interface EdgeRow {
  relation_id: number; source_entity_id: number; target_entity_id: number;
  source_name: string; target_name: string; relation_type: string; evidence_text: string;
  id: number; document_id: number; chunk_index: number; source_type: string;
  source_id: string; locale: string; title: string; heading: string; content: string; url: string;
}
export interface GraphHint { source: string; relation: string; target: string; evidence: string; chunkId: number }
export interface GraphRetrieval { chunks: ChatSearchChunk[]; hints: GraphHint[] }
const EMPTY: GraphRetrieval = { chunks: [], hints: [] };
const MAX_SEEDS = 6;
const MAX_EDGES_PER_HOP = 24;
const MAX_HINTS = 8;
const MAX_EXTRA_CHUNKS = 4;
const MAX_EXTRA_CHARS = 8_000;

function mentions(question: string, name: string): boolean {
  const pos = question.indexOf(name);
  if (pos < 0) return false;
  if (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(name)) return true;
  // Match whole Latin words/technical names, not 'Ni' inside another word.
  let start = pos;
  while (start >= 0) {
    const before = question.slice(0, start).match(/[\p{L}\p{N}]$/u);
    const after = question.slice(start + name.length).match(/^[\p{L}\p{N}]/u);
    if (!before && !after) return true;
    start = question.indexOf(name, start + 1);
  }
  return false;
}

async function getEdges(db: D1Database, frontier: number[], roots: number[], locale: string, excluded: number[]): Promise<EdgeRow[]> {
  if (!frontier.length) return [];
  const rows = await db.prepare(`WITH frontier(id) AS (SELECT CAST(value AS INTEGER) FROM json_each(?)),
    roots(id) AS (SELECT CAST(value AS INTEGER) FROM json_each(?)),
    excluded(id) AS (SELECT CAST(value AS INTEGER) FROM json_each(?)),
    candidate_edges AS (
      SELECT id FROM kg_relations WHERE source_entity_id IN (SELECT id FROM frontier)
      UNION SELECT id FROM kg_relations WHERE target_entity_id IN (SELECT id FROM frontier)
    ), ranked AS (
      SELECT r.id AS relation_id,r.source_entity_id,r.target_entity_id,s.name AS source_name,t.name AS target_name,r.relation_type,
        e.evidence_text,c.id,c.document_id,c.chunk_index,d.source_type,d.source_id,d.locale,c.title,c.heading,c.content,d.url,
        (CASE WHEN r.source_entity_id IN (SELECT id FROM roots) THEN 1 ELSE 0 END + CASE WHEN r.target_entity_id IN (SELECT id FROM roots) THEN 1 ELSE 0 END) AS root_score,
        ROW_NUMBER() OVER (PARTITION BY r.id ORDER BY length(e.evidence_text) DESC,c.id) AS evidence_rank
      FROM candidate_edges ce JOIN kg_relations r ON r.id=ce.id
      JOIN kg_entities s ON s.id=r.source_entity_id JOIN kg_entities t ON t.id=r.target_entity_id
      JOIN kg_evidence e ON e.relation_id=r.id JOIN search_chunks c ON c.id=e.chunk_id
      JOIN search_documents d ON d.id=c.document_id
      WHERE s.locale=? AND t.locale=? AND d.locale=? AND r.id NOT IN (SELECT id FROM excluded)
    ) SELECT * FROM ranked WHERE evidence_rank=1 ORDER BY root_score DESC, length(source_name)+length(target_name) DESC, relation_id LIMIT ?`)
    .bind(JSON.stringify(frontier), JSON.stringify(roots), JSON.stringify(excluded), locale, locale, locale, MAX_EDGES_PER_HOP).all<EdgeRow>();
  return rows.results ?? [];
}

export async function retrieveKnowledgeGraph(db: D1Database, question: string, locale: string, ftsChunks: readonly ChatSearchChunk[]): Promise<GraphRetrieval> {
  const schema = await db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='kg_evidence'").first();
  if (!schema) return EMPTY;
  const normalized = normalizeGraphName(question);
  if (!normalized) return EMPTY;
  const candidates = await db.prepare(`SELECT id,normalized_name FROM kg_entities
    WHERE locale=? AND instr(?,normalized_name)>0
    ORDER BY length(normalized_name) DESC,id LIMIT 80`).bind(locale, normalized).all<EntityRow>();
  const seeds = (candidates.results ?? []).filter((row) => mentions(normalized,row.normalized_name)).slice(0, MAX_SEEDS).map((row) => row.id);
  if (!seeds.length) return EMPTY;
  const first = await getEdges(db,seeds,seeds,locale,[]);
  // Traverse a second hop only via first-hop edges that actually have evidence.
  const next = [...new Set(first.slice(0, 8).flatMap((row) => [row.source_entity_id,row.target_entity_id]))].filter((id) => !seeds.includes(id)).slice(0,8);
  const second = await getEdges(db,next,seeds,locale,first.map((row) => row.relation_id));
  const known = new Set(ftsChunks.map((chunk) => chunk.id));
  const extras = new Map<number, ChatSearchChunk>();
  const hints: GraphHint[] = [];
  let extraChars = 0;
  // Prefer paths rooted in the question while reserving space for a second hop.
  const ordered = [...first.slice(0, 4), ...second.slice(0, 4), ...first.slice(4), ...second.slice(4)];
  for (const row of ordered) {
    if (hints.length >= MAX_HINTS) break;
    if (!known.has(row.id) && !extras.has(row.id)) {
      if (extras.size >= MAX_EXTRA_CHUNKS || extraChars + row.content.length > MAX_EXTRA_CHARS) continue;
      extras.set(row.id, { id: row.id, documentId: row.document_id, chunkIndex: row.chunk_index,
        sourceType: row.source_type, sourceId: row.source_id, locale: row.locale, title: row.title,
        heading: row.heading, content: row.content, url: row.url, rank: 0 });
      extraChars += row.content.length;
    }
    hints.push({ source: row.source_name, relation: row.relation_type, target: row.target_name, evidence: row.evidence_text, chunkId: row.id });
  }
  return { chunks: [...extras.values()], hints };
}
