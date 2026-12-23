# DrBulja chatbot: FTS5 + Knowledge Graph

## Scope and ownership

Additive client feature on v14.8.1. No changes to seed, content model, routes, UI, locale detection, Turnstile, rate limits, existing FTS5 rank/cap (20), exact statistic queries or answer model. No Vectorize, embeddings, graph database or new infrastructure. The Cloudflare AI binding routes extraction and chatbot generation to `openai/gpt-4o-mini` through AI Gateway `default`, using the OpenAI BYOK credential stored by Cloudflare. Provider credentials are not stored in this repository.

- `scripts/chat-knowledge-graph-schema.sql`: D1 tables, indexes, chunk triggers, initial job backfill. Additive and idempotent on the existing v13+ search schema.
- `src/queries/chatbot-knowledge-graph/`: extraction validation, scheduled indexing, deterministic entity lookup and graph traversal. Public API via its manifest.
- `src/worker.ts`: keeps EmDash on its existing 5-minute cron and runs KG on a separate five-minute cron offset by two minutes. KG runs only at UTC minutes 02 and 32 by default. An optional deployment variable enables accelerated backfill.
- `src/pages/api/chat.ts`: optional graph retrieval and merge with the existing FTS5 context; graph errors degrade to FTS5. Statistics continue to bypass retrieval.

## Data model

| Table | Responsibility |
| --- | --- |
| `kg_entities` | locale, type, display name, normalized name; deduplicated by locale + type + normalized name |
| `kg_relations` | directed typed edge between two entity IDs; unique by endpoints + predicate |
| `kg_evidence` | original chunk ID and validated verbatim evidence per relation; multiple chunks may support one edge |
| `kg_index_jobs` | operational queue: one row per chunk, pending/running/done, attempts, lease, next attempt, last error |

The fourth table is not a knowledge graph concept. It prevents repeated AI calls for unchanged/empty chunks, enables backfill, retry and safe concurrent scheduled runs. Entity normalization is intentionally conservative: NFKC, lowercase, whitespace and a few honorific variants. Automatic semantic alias merging and cross-language entity alignment are not implemented. Graphs and evidence are isolated by locale (`en`, `fr`, `de`, `es`, `ja`, `ko`, `zh`). The extractor uses a fixed, extensible entity/predicate vocabulary in `extraction.ts`. It proposes explicit facts only; names and quotations must be found in source text. The original content remains authoritative: matching a quotation does not itself prove semantic entailment.

## Automatic indexing

1. Existing SQL triggers project published Pages, Posts, Products and Services into `search_documents` and `search_chunks` and update FTS5. Draft and deleted content is excluded.
2. KG triggers enqueue new chunks. On chunk replacement/deletion, they remove its old evidence and job immediately. A relation with another live source remains available; a relation without live evidence is not retrievable even before physical cleanup.
3. The dedicated KG cron invokes KG at minutes 02 and 32 (48 runs/day), two minutes after EmDash maintenance. Each eligible invocation claims up to 120 ready chunks in groups of three, using unique 20-minute leases to reject stale AI writes. Calls run at most three AI jobs concurrently per invocation, while job persistence is serialized to one D1 transaction at a time. The write queue waits 11 seconds after every job transaction before starting the next write, claim or cleanup query so D1's short resource window can clear. New groups are not claimed after four minutes of elapsed time; already-started inference may finish later. Failed jobs cannot be retried again within the same invocation. Long indivisible chunks are split with overlap. Model output is constrained by strict JSON Schema, then schema-, type- and quote-validated before persistence. D1 batch writes entities, relations, evidence and completion together. Errors retry with bounded exponential delay. At the start of every run, expired running leases are returned to pending with their stale token cleared; the next claim increments their attempt count and reruns them safely. Empty extractions count as done.
4. Cron removes relations without evidence and then orphan entities.

New/edited published content is queued automatically; the graph is **eventually consistent**, not instantaneous like FTS5. FTS5 remains available immediately. Indexing is limited by backlog, AI latency, the OpenAI project's rate/token limits, failures and Cron execution; the initial backfill can be accelerated with the optional mode below. Inference uses only published content and is billed to the configured OpenAI BYOK project. No extra AI call is made for graph retrieval on the visitor request. No manual graph update after each publication is needed.

## Retrieval

- Reuse the existing locale detection and conversation question resolver.
- FTS5 still retrieves its original ranked top 20 chunks.
- Lookup up to six graph seed nodes whose normalized names occur in the question; enforce Latin word boundaries, allow CJK substring matching. No vector search, LLM-generated SQL or graph query-time model call.
- Follow incoming/outgoing edges up to two hops using parameterized SQL. Only edges with live evidence in the same locale qualify. Cap candidate edges per hop, retain at most eight hints and append up to four distinct original evidence chunks (8,000 content characters total) beyond FTS results. Do not duplicate existing chunks.
- Graph hints are machine-extracted search aids; the generation prompt requires validation against referenced original content, preserves qualifications and rejects unsupported claims. Source links are constructed from the merged original chunks, not hallucinated by extraction.

## Deployment (existing database, no reseed)

From the unpacked project's root (Node version supported by the pinned project, pnpm 11.9):

```bash
pnpm install --frozen-lockfile
pnpm verify:chat-kg
pnpm verify:platform:strict
pnpm chat:kg:remote
pnpm deploy
```

`chat:kg:remote` runs the new additive migration against the existing `drbulja` D1. Do not recreate the database, reseed, or run `chat:search:remote` merely to enable the graph. Existing FTS schema must already be installed. Test staging first. A code-first deployment safely falls back until graph tables exist. No changes to R2, secret values or resource bindings. The ZIP contains source, not the old `dist` build; rebuild before deploy.

Local development: after the local CMS/FTS schema is initialized, `pnpm chat:kg:local`. Use the Cloudflare local Cron test facility or actual staging cron; normal `astro dev` does not by itself prove automatic scheduled execution. The AI binding remains configured as remote, so testing actual AI can incur inference usage.

If the existing destructive FTS schema script is intentionally rerun later, immediately rerun the KG migration too: rebuilding `search_chunks` removes its triggers and old evidence/jobs (foreign keys). The additive KG script restores triggers and backfills the replacement chunks.

## Scheduling and accelerated initial backfill (v14.9.1)

- `wrangler.jsonc` keeps `*/5 * * * *` exclusively for EmDash and adds `2-57/5 * * * *` exclusively for KG. Both run every five minutes, with a two-minute separation so their D1 work does not share the same short resource window. The Worker routes by the exact `controller.cron` value and checks scheduled UTC time, not delivery time.
- Normal mode (`KG_BACKFILL_MODE: "false"` or absent): at most 120 chunks per 30-minute tick, subject to inference duration and retries. This is a cap on chunks, not AI requests: oversized chunks may be split into several calls.
- Accelerated mode (`KG_BACKFILL_MODE: "true"`): set the variable in `wrangler.jsonc`, deploy the Worker, and let KG run every five minutes (same 120-chunk cap, three concurrent AI jobs and one concurrent D1 persistence transaction per invocation). Monitor pending/running jobs with the diagnostic query below. Once none remain, restore `"false"` and redeploy. The mode is opt-in and **does not automatically turn itself off**. It does not reset completed jobs or trigger a full reindex. No new Cloudflare service or D1 table is required.
- The 4-minute claim window prevents large batches of unstarted jobs from being leased. In-flight work can exceed that window; a slow backfill invocation can overlap a subsequent tick, but unique job leases prevent duplicate claims and stale writes. Cloudflare can terminate long scheduled invocations; expired leases are reclaimed later. There is no guaranteed completion time. Retry and cleanup remain automatic. Empty queues do not call AI.
- If v14.9 has already initialized KG tables, v14.9.1 needs only a Worker redeploy; no schema or seed changes. If upgrading straight from v14.8.1, apply `pnpm chat:kg:remote` before deployment.

## Operations

Read-only diagnostics in Wrangler (substitute `--local` for local):

```bash
pnpm exec wrangler d1 execute drbulja --remote --command "SELECT status, COUNT(*) AS total FROM kg_index_jobs GROUP BY status;"
pnpm exec wrangler d1 execute drbulja --remote --command "SELECT COUNT(*) AS entities FROM kg_entities; SELECT COUNT(*) AS relations FROM kg_relations; SELECT COUNT(*) AS evidence FROM kg_evidence;"
pnpm exec wrangler d1 execute drbulja --remote --command "SELECT chunk_id, attempts, last_error FROM kg_index_jobs WHERE last_error IS NOT NULL ORDER BY attempts DESC LIMIT 20;"
pnpm exec wrangler tail
```

To test with the existing database, publish a disposable staging item, confirm its FTS record immediately and KG evidence after indexing; edit it, unpublish it and delete it. Test each supported locale and confirm shared evidence stays while a second source remains. Compare FTS5-only baseline answers to graph-enhanced answers using the fixed 20 questions plus relation/multi-hop questions; record factual correctness, evidence, latency, and costs. Do not claim an improvement percentage without measuring it. Rollback the Worker to its prior version if necessary; the additive KG tables are not needed by the old chatbot and may be retained. Avoid destructive D1 operations without review.

## Verification evidence at handoff

- Local Node SQLite contract test with the actual existing FTS SQL, new KG SQL, actual index/retrieval TypeScript transpiled using locally available TypeScript and a simulated AI/D1 binding: PASS. Covers all four collections, initial backfill/idempotency, draft exclusion, duplicate proof, two hops, no duplicate chunks, locale isolation, empty extraction, invalid quote and predicate, retry, stale lease, edit, unpublish/delete, cleanup and FTS rebuild.
- Focused strict TypeScript check of the KG capability against the supplied Worker binding declarations: PASS (local TypeScript 5.8.3; generated worker-entry backreference excluded because EmDash dependencies are unavailable).
- Platform inventory, i18n topology and structure contracts: PASS (structure used locally available TypeScript 5.8.3 rather than pinned 6.0.3).
- Full strict gate, Astro typecheck/build and staging: NOT verified here. Package installation failed (npm registry DNS unavailable); the pinned dependency set and Astro compiler were absent. Architecture/self-test are blocked by this, not established as passing. Run the commands above before production deploy.

### v14.9.1 verification

The focused contract test also executes the actual scheduled dispatch with mocked EmDash/KG modules, and tests 30-minute normal mode, five-minute backfill mode, the 24-chunk cap, concurrency, idle AI calls and the claim window. No live AI Gateway or D1 usage is needed for these tests. Full Astro/strict verification and live Cron behavior require the pinned dependencies and staging.

Results for v14.9.1: contract test, inventory, i18n topology and structure PASS. Focused TypeScript 5.8.3 check of the modified worker/indexer against the supplied runtime declarations PASS using stubs for the unavailable EmDash module and public query import. Full strict gate attempted but blocked by missing `@astrojs/compiler-rs`; full Astro build and deployed Cron/AI behavior are not verified. No live deployment was performed.

### 2026-11-25 GPT-4o mini BYOK verification

The focused KG contract, Astro typecheck and production build pass. Production
version `1e10f95a-31ca-497b-9264-1e27947587ae` was deployed with accelerated
backfill enabled, then the KG-only reset was applied. The reset preserved 882
search documents and 2,747 FTS/search chunks. The first production diagnostic
showed completed GPT-4o mini jobs with no recorded extraction or JSON errors.
