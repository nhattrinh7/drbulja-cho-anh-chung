-- Additive migration. Requires existing chat-search-schema.sql (v13+).
-- Do not rerun the destructive FTS migration merely to enable KG.
CREATE TABLE IF NOT EXISTS kg_entities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  locale TEXT NOT NULL,
  type TEXT NOT NULL,
  name TEXT NOT NULL,
  normalized_name TEXT NOT NULL,
  UNIQUE(locale, type, normalized_name)
);
CREATE INDEX IF NOT EXISTS idx_kg_entities_locale_name ON kg_entities(locale, normalized_name);

CREATE TABLE IF NOT EXISTS kg_relations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_entity_id INTEGER NOT NULL REFERENCES kg_entities(id) ON DELETE CASCADE,
  relation_type TEXT NOT NULL,
  target_entity_id INTEGER NOT NULL REFERENCES kg_entities(id) ON DELETE CASCADE,
  CHECK(source_entity_id <> target_entity_id),
  UNIQUE(source_entity_id, relation_type, target_entity_id)
);
CREATE INDEX IF NOT EXISTS idx_kg_relations_target ON kg_relations(target_entity_id, relation_type, source_entity_id);

CREATE TABLE IF NOT EXISTS kg_evidence (
  relation_id INTEGER NOT NULL REFERENCES kg_relations(id) ON DELETE CASCADE,
  chunk_id INTEGER NOT NULL REFERENCES search_chunks(id) ON DELETE CASCADE,
  evidence_text TEXT NOT NULL,
  PRIMARY KEY(relation_id, chunk_id)
);
CREATE INDEX IF NOT EXISTS idx_kg_evidence_chunk ON kg_evidence(chunk_id, relation_id);

-- Operational state, not a fourth graph concept. Empty extractions are marked
-- done as well, so unchanged chunks never incur repeated AI inference.
CREATE TABLE IF NOT EXISTS kg_index_jobs (
  chunk_id INTEGER PRIMARY KEY REFERENCES search_chunks(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','running','done')),
  attempts INTEGER NOT NULL DEFAULT 0,
  available_at INTEGER NOT NULL DEFAULT 0,
  lease_token TEXT,
  last_error TEXT
);
CREATE INDEX IF NOT EXISTS idx_kg_jobs_ready ON kg_index_jobs(status, available_at, chunk_id);

CREATE TRIGGER IF NOT EXISTS kg_chunks_ai AFTER INSERT ON search_chunks BEGIN
  INSERT OR IGNORE INTO kg_index_jobs(chunk_id) VALUES (NEW.id);
END;
CREATE TRIGGER IF NOT EXISTS kg_chunks_bu BEFORE UPDATE ON search_chunks
WHEN NEW.document_id <> OLD.document_id OR NEW.title <> OLD.title
 OR NEW.heading <> OLD.heading OR NEW.content <> OLD.content
BEGIN
  DELETE FROM kg_evidence WHERE chunk_id = OLD.id;
  DELETE FROM kg_index_jobs WHERE chunk_id = OLD.id;
END;
CREATE TRIGGER IF NOT EXISTS kg_chunks_au AFTER UPDATE ON search_chunks BEGIN
  INSERT OR IGNORE INTO kg_index_jobs(chunk_id) VALUES (NEW.id);
END;
-- Explicit deletion as well as foreign keys: protects evidence when chunks are
-- deleted by the FTS projection's own triggers (including unpublish/trash).
CREATE TRIGGER IF NOT EXISTS kg_chunks_bd BEFORE DELETE ON search_chunks BEGIN
  DELETE FROM kg_evidence WHERE chunk_id = OLD.id;
  DELETE FROM kg_index_jobs WHERE chunk_id = OLD.id;
END;

INSERT OR IGNORE INTO kg_index_jobs(chunk_id) SELECT id FROM search_chunks;
