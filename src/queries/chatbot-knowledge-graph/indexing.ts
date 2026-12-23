import { ENTITY_TYPES, extractionPrompt, parseGraphFacts, RELATION_TYPES } from "./extraction";

const MODEL = 'openai/gpt-4o-mini'
const BATCH_SIZE = 120;
const CONCURRENCY = 3;
const AI_GATEWAY_OPTIONS = {
  gateway: {
    id: 'default',
    skipCache: true,
  },
} as const
const RESPONSE_FORMAT = {
  type: 'json_schema',
  json_schema: {
    name: 'knowledge_graph_facts',
    strict: true,
    schema: {
      type: 'object',
      properties: {
        facts: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              source: { type: 'string' },
              sourceType: { type: 'string', enum: [...ENTITY_TYPES] },
              relation: { type: 'string', enum: [...RELATION_TYPES] },
              target: { type: 'string' },
              targetType: { type: 'string', enum: [...ENTITY_TYPES] },
              evidence: { type: 'string' },
            },
            required: ['source', 'sourceType', 'relation', 'target', 'targetType', 'evidence'],
            additionalProperties: false,
          },
        },
      },
      required: ['facts'],
      additionalProperties: false,
    },
  },
} as const
// Stop claiming new work before the next optional five-minute backfill tick.
// In-flight inference may finish later; the existing lease protects its writes.
const CLAIM_WINDOW_MS = 4 * 60 * 1000;
const LEASE_SECONDS = 20 * 60;
const D1_WRITE_COOLDOWN_MS = 11_000;
const MAX_INPUT_CHARS = 12_000;
interface JobRow { chunk_id: number; attempts: number }
interface ChunkRow { id: number; locale: string; title: string; heading: string; content: string }
type SerializedWrite = <T>(write: () => Promise<T>) => Promise<T>
interface IndexerOptions { d1WriteCooldownMs?: number }

// Claiming and completion are guarded by a unique lease. If an editor changes
// or deletes content during AI inference, every late write becomes a no-op.
const GUARD = "EXISTS (SELECT 1 FROM kg_index_jobs WHERE chunk_id = ? AND lease_token = ? AND status = 'running')";

function createD1WriteQueue(cooldownMs: number): SerializedWrite {
  let tail: Promise<void> = Promise.resolve()
  return <T>(write: () => Promise<T>): Promise<T> => {
    const result = tail.then(async () => {
      try {
        return await write()
      } finally {
        if (cooldownMs > 0) {
          await new Promise((resolve) => setTimeout(resolve, cooldownMs))
        }
      }
    })
    tail = result.then(() => undefined, () => undefined)
    return result
  }
}

async function indexJob(db: D1Database, ai: Ai, job: JobRow, token: string, write: SerializedWrite): Promise<void> {
  try {
    const chunk = await db.prepare(`SELECT c.id, d.locale, c.title, c.heading, c.content
      FROM search_chunks c JOIN search_documents d ON d.id = c.document_id
      JOIN kg_index_jobs j ON j.chunk_id = c.id WHERE c.id = ? AND j.lease_token = ?`).bind(job.chunk_id, token).first<ChunkRow>();
    if (!chunk) return;
    const header = `Title: ${chunk.title}\nHeading: ${chunk.heading}\nContent:\n`;
    // Oversized indivisible blocks are sliced rather than silently discarded.
    const pieces: string[] = [];
    const size = Math.max(1000, MAX_INPUT_CHARS - header.length);
    for (let offset = 0; offset < chunk.content.length; offset += size - 200) {
      pieces.push(header + chunk.content.slice(offset, offset + size));
      if (offset + size >= chunk.content.length) break;
    }
    if (!pieces.length) pieces.push(header);
    const facts = [] as ReturnType<typeof parseGraphFacts>;
    for (const piece of pieces) {
      const response = await ai.run(MODEL, {
        messages: [{ role: "system", content: extractionPrompt() }, { role: "user", content: piece }],
        max_completion_tokens: 4096,
        temperature: 0.1,
        response_format: RESPONSE_FORMAT,
      }, AI_GATEWAY_OPTIONS)
      facts.push(...parseGraphFacts(response, piece));
    }
    const payload = JSON.stringify(facts);
    const statements = [
      db.prepare(`INSERT INTO kg_entities(locale, type, name, normalized_name)
        SELECT ?, json_extract(value,'$.sourceType'), json_extract(value,'$.source'), json_extract(value,'$.sourceKey') FROM json_each(?) WHERE ${GUARD}
        UNION ALL
        SELECT ?, json_extract(value,'$.targetType'), json_extract(value,'$.target'), json_extract(value,'$.targetKey') FROM json_each(?) WHERE ${GUARD}
        ON CONFLICT(locale,type,normalized_name) DO NOTHING`)
        .bind(chunk.locale, payload, chunk.id, token, chunk.locale, payload, chunk.id, token),
      db.prepare(`INSERT INTO kg_relations(source_entity_id, relation_type, target_entity_id)
        SELECT s.id, json_extract(f.value,'$.relation'), t.id FROM json_each(?) f
        JOIN kg_entities s ON s.locale = ? AND s.type = json_extract(f.value,'$.sourceType') AND s.normalized_name = json_extract(f.value,'$.sourceKey')
        JOIN kg_entities t ON t.locale = s.locale AND t.type = json_extract(f.value,'$.targetType') AND t.normalized_name = json_extract(f.value,'$.targetKey')
        WHERE s.id <> t.id AND ${GUARD}
        ON CONFLICT(source_entity_id,relation_type,target_entity_id) DO NOTHING`)
        .bind(payload, chunk.locale, chunk.id, token),
      db.prepare(`INSERT INTO kg_evidence(relation_id,chunk_id,evidence_text)
        SELECT r.id, ?, json_extract(f.value,'$.evidence') FROM json_each(?) f
        JOIN kg_entities s ON s.locale = ? AND s.type = json_extract(f.value,'$.sourceType') AND s.normalized_name = json_extract(f.value,'$.sourceKey')
        JOIN kg_entities t ON t.locale = s.locale AND t.type = json_extract(f.value,'$.targetType') AND t.normalized_name = json_extract(f.value,'$.targetKey')
        JOIN kg_relations r ON r.source_entity_id = s.id AND r.target_entity_id = t.id AND r.relation_type = json_extract(f.value,'$.relation')
        WHERE ${GUARD} ON CONFLICT(relation_id,chunk_id) DO NOTHING`)
        .bind(chunk.id, payload, chunk.locale, chunk.id, token),
      db.prepare(`UPDATE kg_index_jobs SET status='done', lease_token=NULL, last_error=NULL, available_at=0 WHERE chunk_id=? AND lease_token=? AND status='running'`).bind(chunk.id, token),
    ];
    // AI extraction stays concurrent, but D1 persistence is deliberately
    // serialized to avoid several JSON-heavy transactions landing together.
    await write(() => db.batch(statements));
  } catch (error) {
    const delay = Math.min(3600, 60 * 2 ** Math.min(job.attempts, 6));
    await write(() => db.prepare(`UPDATE kg_index_jobs SET status='pending', lease_token=NULL, available_at=?, last_error=? WHERE chunk_id=? AND lease_token=? AND status='running'`)
      .bind(Math.floor(Date.now() / 1000) + delay, String(error).slice(0, 500), job.chunk_id, token).run());
    console.warn("[chat-kg] extraction retry", job.chunk_id, String(error).slice(0, 200));
  }
}

export async function runKnowledgeGraphIndexer(db: D1Database, ai: Ai, options: IndexerOptions = {}): Promise<void> {
  // Code-first deployment and rolling migration do not break the CMS cron.
  const exists = await db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='kg_index_jobs'").first();
  if (!exists) return;
  const token = crypto.randomUUID();
  const startedAt = Date.now();
  // A fixed eligibility cutoff prevents a job that fails in this invocation
  // from being retried again before the next scheduled invocation.
  const readyAt = Math.floor(startedAt / 1000);
  // A previous invocation may end after claiming work. Requeue only expired
  // leases; the old token can no longer pass the write guards if it returns.
  await db.prepare(`UPDATE kg_index_jobs SET status='pending', lease_token=NULL, available_at=0
    WHERE status='running' AND available_at<=?`).bind(readyAt).run();
  const d1WriteCooldownMs = options.d1WriteCooldownMs ?? D1_WRITE_COOLDOWN_MS
  const write = createD1WriteQueue(d1WriteCooldownMs)
  let processed = 0;
  while (processed < BATCH_SIZE && Date.now() - startedAt < CLAIM_WINDOW_MS) {
    const now = Math.floor(Date.now() / 1000);
    // Claim only the next group, rather than leasing a whole batch that may
    // never start if AI is slow or the scheduled invocation is interrupted.
    const claimed = await db.prepare(`UPDATE kg_index_jobs SET status='running', lease_token=?, available_at=?, attempts=attempts+1
      WHERE chunk_id IN (SELECT chunk_id FROM kg_index_jobs WHERE status IN ('pending','running') AND available_at<=? ORDER BY available_at,chunk_id LIMIT ?)
      RETURNING chunk_id,attempts`).bind(token, now + LEASE_SECONDS, readyAt, Math.min(CONCURRENCY, BATCH_SIZE - processed)).all<JobRow>();
    const jobs = claimed.results ?? [];
    if (!jobs.length) break;
    processed += jobs.length;
    await Promise.all(jobs.map((job) => indexJob(db, ai, job, token, write)));
  }
  // Evidence disappears immediately with the source. Physical removal of
  // shared orphan triples/nodes is maintenance, never required for visibility.
  if (processed > 0) console.info("[chat-kg] processed batch", processed);
  await db.batch([
    db.prepare("DELETE FROM kg_relations WHERE NOT EXISTS (SELECT 1 FROM kg_evidence e WHERE e.relation_id=kg_relations.id)"),
    db.prepare("DELETE FROM kg_entities WHERE NOT EXISTS (SELECT 1 FROM kg_relations r WHERE r.source_entity_id=kg_entities.id) AND NOT EXISTS (SELECT 1 FROM kg_relations r WHERE r.target_entity_id=kg_entities.id)"),
  ]);
}
