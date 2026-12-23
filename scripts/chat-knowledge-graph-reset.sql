-- DESTRUCTIVE: reset the derived Knowledge Graph for a fresh model run.
-- Source content/search_chunks are preserved. Deploy the target model first,
-- then run this file so every chunk is re-indexed by that deployed model.
DELETE FROM kg_evidence;
DELETE FROM kg_relations;
DELETE FROM kg_entities;
DELETE FROM kg_index_jobs;

INSERT INTO kg_index_jobs(chunk_id)
SELECT id FROM search_chunks;

SELECT status, COUNT(*) AS total
FROM kg_index_jobs
GROUP BY status
ORDER BY status;
