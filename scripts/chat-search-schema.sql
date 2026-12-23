-- DrBulja chatbot search index.
-- Run against the same D1 database used by EmDash.

CREATE TABLE IF NOT EXISTS search_documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_type TEXT NOT NULL,
  source_id TEXT NOT NULL,
  locale TEXT NOT NULL DEFAULT 'en',
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL,
  source_updated_at TEXT,
  UNIQUE(source_type, source_id, locale)
);

CREATE INDEX IF NOT EXISTS idx_search_documents_locale
  ON search_documents(locale);
CREATE INDEX IF NOT EXISTS idx_search_documents_source
  ON search_documents(source_type, source_id, locale);

CREATE TABLE IF NOT EXISTS chat_rate_limits (
  client_key TEXT NOT NULL,
  window_start INTEGER NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY(client_key, window_start)
);

CREATE TABLE IF NOT EXISTS chat_daily_rate_limits (
  client_key TEXT NOT NULL,
  day_start INTEGER NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY(client_key, day_start)
);


-- v13 chunked retrieval migration.
-- search_documents stays the canonical one-row-per-entry projection.
-- search_chunks stores structure-aware retrieval chunks.
-- Three external-content FTS5 indexes share search_chunks:
--   search_fts      = English Porter stemming.
--   search_fts_word = word-oriented unicode61 for fr/de/es/ko.
--   search_fts_cjk  = trigram index for ja/zh substring-oriented retrieval.

DROP TRIGGER IF EXISTS search_documents_ai;
DROP TRIGGER IF EXISTS search_documents_ad;
DROP TRIGGER IF EXISTS search_documents_au;
DROP TRIGGER IF EXISTS search_chunks_ai;
DROP TRIGGER IF EXISTS search_chunks_ad;
DROP TRIGGER IF EXISTS search_chunks_au;
DROP VIEW IF EXISTS search_chunk_projection;
DROP TABLE IF EXISTS search_fts;
DROP TABLE IF EXISTS search_fts_word;
DROP TABLE IF EXISTS search_fts_cjk;
DROP TABLE IF EXISTS search_chunks;

-- Reusable expression policy for source JSON:
-- collect public textual leaf values, while excluding URLs and CMS/asset metadata.

DROP TRIGGER IF EXISTS chatbot_pages_ai;
DROP TRIGGER IF EXISTS chatbot_pages_au;
DROP TRIGGER IF EXISTS chatbot_pages_ad;
DROP TRIGGER IF EXISTS chatbot_posts_ai;
DROP TRIGGER IF EXISTS chatbot_posts_au;
DROP TRIGGER IF EXISTS chatbot_posts_ad;
DROP TRIGGER IF EXISTS chatbot_products_ai;
DROP TRIGGER IF EXISTS chatbot_products_au;
DROP TRIGGER IF EXISTS chatbot_products_ad;
DROP TRIGGER IF EXISTS chatbot_services_ai;
DROP TRIGGER IF EXISTS chatbot_services_au;
DROP TRIGGER IF EXISTS chatbot_services_ad;

CREATE TRIGGER chatbot_pages_ai
AFTER INSERT ON ec_pages
WHEN NEW.status = 'published' AND NEW.deleted_at IS NULL
BEGIN
  INSERT INTO search_documents(source_type, source_id, locale, title, content, url, source_updated_at)
  VALUES (
    'pages', NEW.id, NEW.locale, NEW.title,
    trim(
      coalesce(NEW.excerpt, '') || ' ' ||
      coalesce((
        SELECT group_concat(value, ' ')
        FROM json_tree(coalesce(NEW.content, '[]'))
        WHERE type = 'text'
          AND coalesce(key, '') NOT IN ('_key','_type','_ref','provider','id','filename','mimeType','storageKey','url','href','cta_url','primary_cta_url','secondary_cta_url','entry_slug','collection','style','listItem')
          AND value NOT LIKE 'http://%'
          AND value NOT LIKE 'https://%'
          AND value NOT LIKE 'mailto:%'
          AND value NOT LIKE '/%'
      ), '') || ' ' ||
      coalesce((
        SELECT group_concat(value, ' ')
        FROM json_tree(coalesce(NEW.layout, '[]'))
        WHERE type = 'text'
          AND coalesce(key, '') NOT IN ('_key','_type','_ref','provider','id','filename','mimeType','storageKey','url','href','cta_url','primary_cta_url','secondary_cta_url','entry_slug','collection','style','listItem')
          AND value NOT LIKE 'http://%'
          AND value NOT LIKE 'https://%'
          AND value NOT LIKE 'mailto:%'
          AND value NOT LIKE '/%'
      ), '')
    ),
    CASE WHEN NEW.locale = 'en' THEN CASE WHEN NEW.slug = 'home' THEN '/' ELSE '/' || NEW.slug END ELSE CASE WHEN NEW.slug = 'home' THEN '/' || NEW.locale ELSE '/' || NEW.locale || '/' || NEW.slug END END,
    NEW.updated_at
  )
  ON CONFLICT(source_type, source_id, locale) DO UPDATE SET
    title = excluded.title,
    content = excluded.content,
    url = excluded.url,
    source_updated_at = excluded.source_updated_at;
END;

CREATE TRIGGER chatbot_pages_au
AFTER UPDATE ON ec_pages
BEGIN
  DELETE FROM search_documents
    WHERE source_type = 'pages' AND source_id = OLD.id AND locale = OLD.locale;
  DELETE FROM search_documents
    WHERE source_type = 'pages' AND source_id = NEW.id AND locale = NEW.locale;
  INSERT INTO search_documents(source_type, source_id, locale, title, content, url, source_updated_at)
  SELECT
    'pages', NEW.id, NEW.locale, NEW.title,
    trim(
      coalesce(NEW.excerpt, '') || ' ' ||
      coalesce((SELECT group_concat(value, ' ') FROM json_tree(coalesce(NEW.content, '[]')) WHERE type='text' AND coalesce(key,'') NOT IN ('_key','_type','_ref','provider','id','filename','mimeType','storageKey','url','href','cta_url','primary_cta_url','secondary_cta_url','entry_slug','collection','style','listItem') AND value NOT LIKE 'http://%' AND value NOT LIKE 'https://%' AND value NOT LIKE 'mailto:%' AND value NOT LIKE '/%'), '') || ' ' ||
      coalesce((SELECT group_concat(value, ' ') FROM json_tree(coalesce(NEW.layout, '[]')) WHERE type='text' AND coalesce(key,'') NOT IN ('_key','_type','_ref','provider','id','filename','mimeType','storageKey','url','href','cta_url','primary_cta_url','secondary_cta_url','entry_slug','collection','style','listItem') AND value NOT LIKE 'http://%' AND value NOT LIKE 'https://%' AND value NOT LIKE 'mailto:%' AND value NOT LIKE '/%'), '')
    ),
    CASE WHEN NEW.locale = 'en' THEN CASE WHEN NEW.slug = 'home' THEN '/' ELSE '/' || NEW.slug END ELSE CASE WHEN NEW.slug = 'home' THEN '/' || NEW.locale ELSE '/' || NEW.locale || '/' || NEW.slug END END,
    NEW.updated_at
  WHERE NEW.status = 'published' AND NEW.deleted_at IS NULL;
END;

CREATE TRIGGER chatbot_pages_ad
AFTER DELETE ON ec_pages
BEGIN
  DELETE FROM search_documents WHERE source_type='pages' AND source_id=OLD.id AND locale=OLD.locale;
END;

CREATE TRIGGER chatbot_posts_ai
AFTER INSERT ON ec_posts
WHEN NEW.status = 'published' AND NEW.deleted_at IS NULL
BEGIN
  INSERT INTO search_documents(source_type, source_id, locale, title, content, url, source_updated_at)
  VALUES (
    'posts', NEW.id, NEW.locale, NEW.title,
    trim(coalesce(NEW.excerpt,'') || ' ' || coalesce((SELECT group_concat(value,' ') FROM json_tree(coalesce(NEW.content,'[]')) WHERE type='text' AND coalesce(key,'') NOT IN ('_key','_type','_ref','provider','id','filename','mimeType','storageKey','url','href','entry_slug','collection','style','listItem') AND value NOT LIKE 'http://%' AND value NOT LIKE 'https://%' AND value NOT LIKE 'mailto:%' AND value NOT LIKE '/%'),'')),
    CASE WHEN NEW.locale = 'en' THEN '/posts/' || NEW.slug ELSE '/' || NEW.locale || '/posts/' || NEW.slug END,
    NEW.updated_at
  )
  ON CONFLICT(source_type, source_id, locale) DO UPDATE SET title=excluded.title, content=excluded.content, url=excluded.url, source_updated_at=excluded.source_updated_at;
END;

CREATE TRIGGER chatbot_posts_au
AFTER UPDATE ON ec_posts
BEGIN
  DELETE FROM search_documents WHERE source_type='posts' AND source_id=OLD.id AND locale=OLD.locale;
  DELETE FROM search_documents WHERE source_type='posts' AND source_id=NEW.id AND locale=NEW.locale;
  INSERT INTO search_documents(source_type, source_id, locale, title, content, url, source_updated_at)
  SELECT 'posts', NEW.id, NEW.locale, NEW.title,
    trim(coalesce(NEW.excerpt,'') || ' ' || coalesce((SELECT group_concat(value,' ') FROM json_tree(coalesce(NEW.content,'[]')) WHERE type='text' AND coalesce(key,'') NOT IN ('_key','_type','_ref','provider','id','filename','mimeType','storageKey','url','href','entry_slug','collection','style','listItem') AND value NOT LIKE 'http://%' AND value NOT LIKE 'https://%' AND value NOT LIKE 'mailto:%' AND value NOT LIKE '/%'),'')),
    CASE WHEN NEW.locale = 'en' THEN '/posts/' || NEW.slug ELSE '/' || NEW.locale || '/posts/' || NEW.slug END, NEW.updated_at
  WHERE NEW.status='published' AND NEW.deleted_at IS NULL;
END;

CREATE TRIGGER chatbot_posts_ad
AFTER DELETE ON ec_posts
BEGIN
  DELETE FROM search_documents WHERE source_type='posts' AND source_id=OLD.id AND locale=OLD.locale;
END;

CREATE TRIGGER chatbot_products_ai
AFTER INSERT ON ec_products
WHEN NEW.status = 'published' AND NEW.deleted_at IS NULL
BEGIN
  INSERT INTO search_documents(source_type, source_id, locale, title, content, url, source_updated_at)
  VALUES (
    'products', NEW.id, NEW.locale, NEW.title,
    trim(coalesce(NEW.excerpt,'') || ' ' || coalesce((SELECT group_concat(value,' ') FROM json_tree(coalesce(NEW.description,'[]')) WHERE type='text' AND coalesce(key,'') NOT IN ('_key','_type','_ref','provider','id','filename','mimeType','storageKey','url','href','entry_slug','collection','style','listItem') AND value NOT LIKE 'http://%' AND value NOT LIKE 'https://%' AND value NOT LIKE 'mailto:%' AND value NOT LIKE '/%'),'')),
    CASE WHEN NEW.locale = 'en' THEN '/products/' || NEW.slug ELSE '/' || NEW.locale || '/products/' || NEW.slug END,
    NEW.updated_at
  )
  ON CONFLICT(source_type, source_id, locale) DO UPDATE SET title=excluded.title, content=excluded.content, url=excluded.url, source_updated_at=excluded.source_updated_at;
END;

CREATE TRIGGER chatbot_products_au
AFTER UPDATE ON ec_products
BEGIN
  DELETE FROM search_documents WHERE source_type='products' AND source_id=OLD.id AND locale=OLD.locale;
  DELETE FROM search_documents WHERE source_type='products' AND source_id=NEW.id AND locale=NEW.locale;
  INSERT INTO search_documents(source_type, source_id, locale, title, content, url, source_updated_at)
  SELECT 'products', NEW.id, NEW.locale, NEW.title,
    trim(coalesce(NEW.excerpt,'') || ' ' || coalesce((SELECT group_concat(value,' ') FROM json_tree(coalesce(NEW.description,'[]')) WHERE type='text' AND coalesce(key,'') NOT IN ('_key','_type','_ref','provider','id','filename','mimeType','storageKey','url','href','entry_slug','collection','style','listItem') AND value NOT LIKE 'http://%' AND value NOT LIKE 'https://%' AND value NOT LIKE 'mailto:%' AND value NOT LIKE '/%'),'')),
    CASE WHEN NEW.locale = 'en' THEN '/products/' || NEW.slug ELSE '/' || NEW.locale || '/products/' || NEW.slug END, NEW.updated_at
  WHERE NEW.status='published' AND NEW.deleted_at IS NULL;
END;

CREATE TRIGGER chatbot_products_ad
AFTER DELETE ON ec_products
BEGIN
  DELETE FROM search_documents WHERE source_type='products' AND source_id=OLD.id AND locale=OLD.locale;
END;

CREATE TRIGGER chatbot_services_ai
AFTER INSERT ON ec_services
WHEN NEW.status = 'published' AND NEW.deleted_at IS NULL
BEGIN
  INSERT INTO search_documents(source_type, source_id, locale, title, content, url, source_updated_at)
  VALUES (
    'services', NEW.id, NEW.locale, NEW.title,
    trim(coalesce(NEW.excerpt,'') || ' ' || coalesce((SELECT group_concat(value,' ') FROM json_tree(coalesce(NEW.description,'[]')) WHERE type='text' AND coalesce(key,'') NOT IN ('_key','_type','_ref','provider','id','filename','mimeType','storageKey','url','href','entry_slug','collection','style','listItem') AND value NOT LIKE 'http://%' AND value NOT LIKE 'https://%' AND value NOT LIKE 'mailto:%' AND value NOT LIKE '/%'),'')),
    CASE WHEN NEW.locale = 'en' THEN '/services/' || NEW.slug ELSE '/' || NEW.locale || '/services/' || NEW.slug END,
    NEW.updated_at
  )
  ON CONFLICT(source_type, source_id, locale) DO UPDATE SET title=excluded.title, content=excluded.content, url=excluded.url, source_updated_at=excluded.source_updated_at;
END;

CREATE TRIGGER chatbot_services_au
AFTER UPDATE ON ec_services
BEGIN
  DELETE FROM search_documents WHERE source_type='services' AND source_id=OLD.id AND locale=OLD.locale;
  DELETE FROM search_documents WHERE source_type='services' AND source_id=NEW.id AND locale=NEW.locale;
  INSERT INTO search_documents(source_type, source_id, locale, title, content, url, source_updated_at)
  SELECT 'services', NEW.id, NEW.locale, NEW.title,
    trim(coalesce(NEW.excerpt,'') || ' ' || coalesce((SELECT group_concat(value,' ') FROM json_tree(coalesce(NEW.description,'[]')) WHERE type='text' AND coalesce(key,'') NOT IN ('_key','_type','_ref','provider','id','filename','mimeType','storageKey','url','href','entry_slug','collection','style','listItem') AND value NOT LIKE 'http://%' AND value NOT LIKE 'https://%' AND value NOT LIKE 'mailto:%' AND value NOT LIKE '/%'),'')),
    CASE WHEN NEW.locale = 'en' THEN '/services/' || NEW.slug ELSE '/' || NEW.locale || '/services/' || NEW.slug END, NEW.updated_at
  WHERE NEW.status='published' AND NEW.deleted_at IS NULL;
END;

CREATE TRIGGER chatbot_services_ad
AFTER DELETE ON ec_services
BEGIN
  DELETE FROM search_documents WHERE source_type='services' AND source_id=OLD.id AND locale=OLD.locale;
END;

-- Full backfill. Re-running is safe: existing documents are updated.
INSERT INTO search_documents(source_type, source_id, locale, title, content, url, source_updated_at)
SELECT 'pages', id, locale, title,
  trim(coalesce(excerpt,'') || ' ' || coalesce((SELECT group_concat(value,' ') FROM json_tree(coalesce(ec_pages.content,'[]')) WHERE type='text' AND coalesce(key,'') NOT IN ('_key','_type','_ref','provider','id','filename','mimeType','storageKey','url','href','cta_url','primary_cta_url','secondary_cta_url','entry_slug','collection','style','listItem') AND value NOT LIKE 'http://%' AND value NOT LIKE 'https://%' AND value NOT LIKE 'mailto:%' AND value NOT LIKE '/%'),'') || ' ' || coalesce((SELECT group_concat(value,' ') FROM json_tree(coalesce(ec_pages.layout,'[]')) WHERE type='text' AND coalesce(key,'') NOT IN ('_key','_type','_ref','provider','id','filename','mimeType','storageKey','url','href','cta_url','primary_cta_url','secondary_cta_url','entry_slug','collection','style','listItem') AND value NOT LIKE 'http://%' AND value NOT LIKE 'https://%' AND value NOT LIKE 'mailto:%' AND value NOT LIKE '/%'),'')),
  CASE WHEN locale = 'en' THEN CASE WHEN slug='home' THEN '/' ELSE '/' || slug END ELSE CASE WHEN slug='home' THEN '/' || locale ELSE '/' || locale || '/' || slug END END,
  updated_at
FROM ec_pages
WHERE status='published' AND deleted_at IS NULL
ON CONFLICT(source_type, source_id, locale) DO UPDATE SET title=excluded.title, content=excluded.content, url=excluded.url, source_updated_at=excluded.source_updated_at;

INSERT INTO search_documents(source_type, source_id, locale, title, content, url, source_updated_at)
SELECT 'posts', id, locale, title,
  trim(coalesce(excerpt,'') || ' ' || coalesce((SELECT group_concat(value,' ') FROM json_tree(coalesce(ec_posts.content,'[]')) WHERE type='text' AND coalesce(key,'') NOT IN ('_key','_type','_ref','provider','id','filename','mimeType','storageKey','url','href','entry_slug','collection','style','listItem') AND value NOT LIKE 'http://%' AND value NOT LIKE 'https://%' AND value NOT LIKE 'mailto:%' AND value NOT LIKE '/%'),'')),
  CASE WHEN locale = 'en' THEN '/posts/' || slug ELSE '/' || locale || '/posts/' || slug END, updated_at
FROM ec_posts
WHERE status='published' AND deleted_at IS NULL
ON CONFLICT(source_type, source_id, locale) DO UPDATE SET title=excluded.title, content=excluded.content, url=excluded.url, source_updated_at=excluded.source_updated_at;

INSERT INTO search_documents(source_type, source_id, locale, title, content, url, source_updated_at)
SELECT 'products', id, locale, title,
  trim(coalesce(excerpt,'') || ' ' || coalesce((SELECT group_concat(value,' ') FROM json_tree(coalesce(ec_products.description,'[]')) WHERE type='text' AND coalesce(key,'') NOT IN ('_key','_type','_ref','provider','id','filename','mimeType','storageKey','url','href','entry_slug','collection','style','listItem') AND value NOT LIKE 'http://%' AND value NOT LIKE 'https://%' AND value NOT LIKE 'mailto:%' AND value NOT LIKE '/%'),'')),
  CASE WHEN locale = 'en' THEN '/products/' || slug ELSE '/' || locale || '/products/' || slug END, updated_at
FROM ec_products
WHERE status='published' AND deleted_at IS NULL
ON CONFLICT(source_type, source_id, locale) DO UPDATE SET title=excluded.title, content=excluded.content, url=excluded.url, source_updated_at=excluded.source_updated_at;

INSERT INTO search_documents(source_type, source_id, locale, title, content, url, source_updated_at)
SELECT 'services', id, locale, title,
  trim(coalesce(excerpt,'') || ' ' || coalesce((SELECT group_concat(value,' ') FROM json_tree(coalesce(ec_services.description,'[]')) WHERE type='text' AND coalesce(key,'') NOT IN ('_key','_type','_ref','provider','id','filename','mimeType','storageKey','url','href','entry_slug','collection','style','listItem') AND value NOT LIKE 'http://%' AND value NOT LIKE 'https://%' AND value NOT LIKE 'mailto:%' AND value NOT LIKE '/%'),'')),
  CASE WHEN locale = 'en' THEN '/services/' || slug ELSE '/' || locale || '/services/' || slug END, updated_at
FROM ec_services
WHERE status='published' AND deleted_at IS NULL
ON CONFLICT(source_type, source_id, locale) DO UPDATE SET title=excluded.title, content=excluded.content, url=excluded.url, source_updated_at=excluded.source_updated_at;


-- Remove any stale search documents that no longer point at a public entry.
DELETE FROM search_documents
WHERE
  (source_type='pages' AND NOT EXISTS (SELECT 1 FROM ec_pages p WHERE p.id=search_documents.source_id AND p.locale=search_documents.locale AND p.status='published' AND p.deleted_at IS NULL))
  OR (source_type='posts' AND NOT EXISTS (SELECT 1 FROM ec_posts p WHERE p.id=search_documents.source_id AND p.locale=search_documents.locale AND p.status='published' AND p.deleted_at IS NULL))
  OR (source_type='products' AND NOT EXISTS (SELECT 1 FROM ec_products p WHERE p.id=search_documents.source_id AND p.locale=search_documents.locale AND p.status='published' AND p.deleted_at IS NULL))
  OR (source_type='services' AND NOT EXISTS (SELECT 1 FROM ec_services p WHERE p.id=search_documents.source_id AND p.locale=search_documents.locale AND p.status='published' AND p.deleted_at IS NULL))
  OR source_type NOT IN ('pages','posts','products','services');

CREATE TABLE search_chunks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  document_id INTEGER NOT NULL REFERENCES search_documents(id) ON DELETE CASCADE,
  chunk_index INTEGER NOT NULL,
  title TEXT NOT NULL,
  heading TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL,
  UNIQUE(document_id, chunk_index)
);

CREATE INDEX idx_search_chunks_document
  ON search_chunks(document_id, chunk_index);

-- Read-only projection that derives logical chunks from EmDash source JSON.
-- Portable Text is grouped by heading (H1-H6), then by roughly 1,800 chars
-- while keeping top-level blocks intact. Page Blocks become independent
-- sections using heading/title/eyebrow when available.
CREATE VIEW search_chunk_projection AS
WITH
portable_sources AS (
  SELECT 'posts' AS source_type, id AS source_id, locale, title, excerpt, content AS body_json
  FROM ec_posts WHERE status='published' AND deleted_at IS NULL
  UNION ALL
  SELECT 'products', id, locale, title, excerpt, description
  FROM ec_products WHERE status='published' AND deleted_at IS NULL
  UNION ALL
  SELECT 'services', id, locale, title, excerpt, description
  FROM ec_services WHERE status='published' AND deleted_at IS NULL
),
portable_nodes AS (
  SELECT source_type, source_id, locale, title, -1 AS node_index, 0 AS is_heading,
         trim(coalesce(excerpt,'')) AS node_text
  FROM portable_sources
  WHERE trim(coalesce(excerpt,'')) <> ''
  UNION ALL
  SELECT s.source_type, s.source_id, s.locale, s.title,
         CAST(j.key AS INTEGER) AS node_index,
         CASE WHEN json_extract(j.value,'$.style') IN ('h1','h2','h3','h4','h5','h6') THEN 1 ELSE 0 END AS is_heading,
         trim(coalesce((
           SELECT group_concat(value,' ')
           FROM json_tree(j.value)
           WHERE type='text'
             AND coalesce(key,'') NOT IN ('_key','_type','_ref','provider','id','filename','mimeType','storageKey','url','href','entry_slug','collection','style','listItem')
             AND value NOT LIKE 'http://%'
             AND value NOT LIKE 'https://%'
             AND value NOT LIKE 'mailto:%'
             AND value NOT LIKE '/%'
         ),'')) AS node_text
  FROM portable_sources s
  JOIN json_each(CASE WHEN json_valid(s.body_json) THEN s.body_json ELSE '[]' END) j
),
portable_sectioned AS (
  SELECT *,
         SUM(is_heading) OVER (
           PARTITION BY source_type, source_id, locale
           ORDER BY node_index
           ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
         ) AS section_no
  FROM portable_nodes
),
portable_positioned AS (
  SELECT *,
         MAX(CASE WHEN is_heading=1 THEN node_text END) OVER (
           PARTITION BY source_type, source_id, locale, section_no
         ) AS section_heading,
         coalesce(SUM(CASE WHEN is_heading=0 AND node_text<>'' THEN length(node_text)+1 ELSE 0 END) OVER (
           PARTITION BY source_type, source_id, locale, section_no
           ORDER BY node_index
           ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING
         ),0) AS start_chars
  FROM portable_sectioned
),
portable_grouped AS (
  SELECT source_type, source_id, locale, title, section_no,
         CAST(start_chars / 1800 AS INTEGER) AS part_no,
         coalesce(MAX(section_heading),'') AS heading,
         trim(group_concat(CASE WHEN is_heading=0 THEN node_text END, char(10))) AS content
  FROM portable_positioned
  WHERE is_heading=0 AND node_text<>''
  GROUP BY source_type, source_id, locale, title, section_no, CAST(start_chars / 1800 AS INTEGER)
),
portable_chunks AS (
  SELECT source_type, source_id, locale, title,
         ROW_NUMBER() OVER (
           PARTITION BY source_type, source_id, locale
           ORDER BY section_no, part_no
         ) - 1 AS chunk_index,
         heading,
         content
  FROM portable_grouped
  WHERE content<>''
),
page_sources AS (
  SELECT id AS source_id, locale, title, excerpt, content AS content_json, layout AS layout_json
  FROM ec_pages WHERE status='published' AND deleted_at IS NULL
),
page_nodes AS (
  SELECT source_id, locale, title, -100000 AS node_index, 0 AS is_heading,
         trim(coalesce(excerpt,'')) AS node_text
  FROM page_sources
  WHERE trim(coalesce(excerpt,'')) <> ''
  UNION ALL
  -- If a Page has Portable Text content, it is the canonical searchable body.
  SELECT p.source_id, p.locale, p.title,
         CAST(j.key AS INTEGER) AS node_index,
         CASE WHEN json_extract(j.value,'$.style') IN ('h1','h2','h3','h4','h5','h6') THEN 1 ELSE 0 END AS is_heading,
         trim(coalesce((
           SELECT group_concat(value,' ')
           FROM json_tree(j.value)
           WHERE type='text'
             AND coalesce(key,'') NOT IN ('_key','_type','_ref','provider','id','filename','mimeType','storageKey','url','href','cta_url','primary_cta_url','secondary_cta_url','entry_slug','collection','style','listItem')
             AND value NOT LIKE 'http://%'
             AND value NOT LIKE 'https://%'
             AND value NOT LIKE 'mailto:%'
             AND value NOT LIKE '/%'
         ),'')) AS node_text
  FROM page_sources p
  JOIN json_each(CASE WHEN json_valid(p.content_json) THEN p.content_json ELSE '[]' END) j
  UNION ALL
  -- Layout is used only when Page content is empty. Each Page Block starts a
  -- new section using heading/title/eyebrow when available.
  SELECT p.source_id, p.locale, p.title,
         100000 + CAST(j.key AS INTEGER) * 10000 AS node_index,
         1 AS is_heading,
         trim(coalesce(
           CASE WHEN json_type(j.value,'$.heading')='text' THEN json_extract(j.value,'$.heading') END,
           CASE WHEN json_type(j.value,'$.title')='text' THEN json_extract(j.value,'$.title') END,
           CASE WHEN json_type(j.value,'$.eyebrow')='text' THEN json_extract(j.value,'$.eyebrow') END,
           ''
         )) AS node_text
  FROM page_sources p
  JOIN json_each(CASE WHEN json_valid(p.layout_json) THEN p.layout_json ELSE '[]' END) j
  WHERE json_array_length(CASE WHEN json_valid(p.content_json) THEN p.content_json ELSE '[]' END)=0
  UNION ALL
  -- Non-body Page Block fields (summary, subtitle, items, labels...) stay with
  -- the block heading. A nested Portable Text body is handled separately below.
  SELECT p.source_id, p.locale, p.title,
         100001 + CAST(j.key AS INTEGER) * 10000 AS node_index,
         0 AS is_heading,
         trim(coalesce((
           SELECT group_concat(value,' ')
           FROM json_tree(j.value)
           WHERE type='text'
             AND coalesce(key,'') NOT IN ('_key','_type','_ref','provider','id','filename','mimeType','storageKey','url','href','cta_url','primary_cta_url','secondary_cta_url','entry_slug','collection','style','listItem','heading','title','eyebrow','body')
             AND fullkey NOT LIKE '$.body%'
             AND value NOT LIKE 'http://%'
             AND value NOT LIKE 'https://%'
             AND value NOT LIKE 'mailto:%'
             AND value NOT LIKE '/%'
         ),'')) AS node_text
  FROM page_sources p
  JOIN json_each(CASE WHEN json_valid(p.layout_json) THEN p.layout_json ELSE '[]' END) j
  WHERE json_array_length(CASE WHEN json_valid(p.content_json) THEN p.content_json ELSE '[]' END)=0
  UNION ALL
  -- When a Page Block owns Portable Text in `body`, preserve its internal
  -- heading structure instead of flattening the entire block into one chunk.
  SELECT p.source_id, p.locale, p.title,
         100100 + CAST(j.key AS INTEGER) * 10000 + CAST(b.key AS INTEGER) AS node_index,
         CASE WHEN json_extract(b.value,'$.style') IN ('h1','h2','h3','h4','h5','h6') THEN 1 ELSE 0 END AS is_heading,
         trim(coalesce((
           SELECT group_concat(value,' ')
           FROM json_tree(b.value)
           WHERE type='text'
             AND coalesce(key,'') NOT IN ('_key','_type','_ref','provider','id','filename','mimeType','storageKey','url','href','cta_url','primary_cta_url','secondary_cta_url','entry_slug','collection','style','listItem')
             AND value NOT LIKE 'http://%'
             AND value NOT LIKE 'https://%'
             AND value NOT LIKE 'mailto:%'
             AND value NOT LIKE '/%'
         ),'')) AS node_text
  FROM page_sources p
  JOIN json_each(CASE WHEN json_valid(p.layout_json) THEN p.layout_json ELSE '[]' END) j
  JOIN json_each(CASE WHEN json_type(j.value,'$.body')='array' THEN json_extract(j.value,'$.body') ELSE '[]' END) b
  WHERE json_array_length(CASE WHEN json_valid(p.content_json) THEN p.content_json ELSE '[]' END)=0
),
page_sectioned AS (
  SELECT *,
         SUM(is_heading) OVER (
           PARTITION BY source_id, locale
           ORDER BY node_index
           ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
         ) AS section_no
  FROM page_nodes
),
page_positioned AS (
  SELECT *,
         MAX(CASE WHEN is_heading=1 THEN node_text END) OVER (
           PARTITION BY source_id, locale, section_no
         ) AS section_heading,
         coalesce(SUM(CASE WHEN is_heading=0 AND node_text<>'' THEN length(node_text)+1 ELSE 0 END) OVER (
           PARTITION BY source_id, locale, section_no
           ORDER BY node_index
           ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING
         ),0) AS start_chars
  FROM page_sectioned
),
page_grouped AS (
  SELECT source_id, locale, title, section_no,
         CAST(start_chars / 1800 AS INTEGER) AS part_no,
         coalesce(MAX(section_heading),'') AS heading,
         trim(group_concat(CASE WHEN is_heading=0 THEN node_text END, char(10))) AS content
  FROM page_positioned
  WHERE is_heading=0 AND node_text<>''
  GROUP BY source_id, locale, title, section_no, CAST(start_chars / 1800 AS INTEGER)
),
page_chunks AS (
  SELECT 'pages' AS source_type, source_id, locale, title,
         ROW_NUMBER() OVER (
           PARTITION BY source_id, locale
           ORDER BY section_no, part_no
         ) - 1 AS chunk_index,
         heading,
         content
  FROM page_grouped
  WHERE content<>''
)
SELECT source_type, source_id, locale, title, chunk_index, heading, content
FROM portable_chunks
UNION ALL
SELECT source_type, source_id, locale, title, chunk_index, heading, content
FROM page_chunks;

CREATE VIRTUAL TABLE search_fts USING fts5(
  title,
  heading,
  content,
  content='search_chunks',
  content_rowid='id',
  tokenize='porter unicode61'
);

CREATE VIRTUAL TABLE search_fts_word USING fts5(
  title,
  heading,
  content,
  content='search_chunks',
  content_rowid='id',
  tokenize='unicode61'
);

CREATE VIRTUAL TABLE search_fts_cjk USING fts5(
  title,
  heading,
  content,
  content='search_chunks',
  content_rowid='id',
  tokenize='trigram'
);

CREATE TRIGGER search_chunks_ai
AFTER INSERT ON search_chunks BEGIN
  INSERT INTO search_fts(rowid, title, heading, content)
  VALUES (NEW.id, NEW.title, NEW.heading, NEW.content);
  INSERT INTO search_fts_word(rowid, title, heading, content)
  VALUES (NEW.id, NEW.title, NEW.heading, NEW.content);
  INSERT INTO search_fts_cjk(rowid, title, heading, content)
  VALUES (NEW.id, NEW.title, NEW.heading, NEW.content);
END;

CREATE TRIGGER search_chunks_ad
AFTER DELETE ON search_chunks BEGIN
  INSERT INTO search_fts(search_fts, rowid, title, heading, content)
  VALUES ('delete', OLD.id, OLD.title, OLD.heading, OLD.content);
  INSERT INTO search_fts_word(search_fts_word, rowid, title, heading, content)
  VALUES ('delete', OLD.id, OLD.title, OLD.heading, OLD.content);
  INSERT INTO search_fts_cjk(search_fts_cjk, rowid, title, heading, content)
  VALUES ('delete', OLD.id, OLD.title, OLD.heading, OLD.content);
END;

CREATE TRIGGER search_chunks_au
AFTER UPDATE ON search_chunks BEGIN
  INSERT INTO search_fts(search_fts, rowid, title, heading, content)
  VALUES ('delete', OLD.id, OLD.title, OLD.heading, OLD.content);
  INSERT INTO search_fts_word(search_fts_word, rowid, title, heading, content)
  VALUES ('delete', OLD.id, OLD.title, OLD.heading, OLD.content);
  INSERT INTO search_fts_cjk(search_fts_cjk, rowid, title, heading, content)
  VALUES ('delete', OLD.id, OLD.title, OLD.heading, OLD.content);
  INSERT INTO search_fts(rowid, title, heading, content)
  VALUES (NEW.id, NEW.title, NEW.heading, NEW.content);
  INSERT INTO search_fts_word(rowid, title, heading, content)
  VALUES (NEW.id, NEW.title, NEW.heading, NEW.content);
  INSERT INTO search_fts_cjk(rowid, title, heading, content)
  VALUES (NEW.id, NEW.title, NEW.heading, NEW.content);
END;

CREATE TRIGGER search_documents_ai
AFTER INSERT ON search_documents BEGIN
  INSERT INTO search_chunks(document_id, chunk_index, title, heading, content)
  SELECT NEW.id, p.chunk_index, p.title, p.heading, p.content
  FROM search_chunk_projection p
  WHERE p.source_type=NEW.source_type
    AND p.source_id=NEW.source_id
    AND p.locale=NEW.locale;
END;

CREATE TRIGGER search_documents_ad
AFTER DELETE ON search_documents BEGIN
  DELETE FROM search_chunks WHERE document_id=OLD.id;
END;

CREATE TRIGGER search_documents_au
AFTER UPDATE ON search_documents BEGIN
  DELETE FROM search_chunks WHERE document_id=OLD.id;
  INSERT INTO search_chunks(document_id, chunk_index, title, heading, content)
  SELECT NEW.id, p.chunk_index, p.title, p.heading, p.content
  FROM search_chunk_projection p
  WHERE p.source_type=NEW.source_type
    AND p.source_id=NEW.source_id
    AND p.locale=NEW.locale;
END;

-- Backfill all current chunks from the canonical document rows.
INSERT INTO search_chunks(document_id, chunk_index, title, heading, content)
SELECT d.id, p.chunk_index, p.title, p.heading, p.content
FROM search_chunk_projection p
JOIN search_documents d
  ON d.source_type=p.source_type
 AND d.source_id=p.source_id
 AND d.locale=p.locale
ORDER BY d.id, p.chunk_index;

-- External-content FTS5 indexes are rebuilt from search_chunks after backfill.
INSERT INTO search_fts(search_fts) VALUES ('rebuild');
INSERT INTO search_fts_word(search_fts_word) VALUES ('rebuild');
INSERT INTO search_fts_cjk(search_fts_cjk) VALUES ('rebuild');
