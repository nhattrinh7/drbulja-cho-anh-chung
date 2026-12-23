-- Adds the chatbot daily per-IP rate-limit counter without rebuilding search data.
CREATE TABLE IF NOT EXISTS chat_daily_rate_limits (
  client_key TEXT NOT NULL,
  day_start INTEGER NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY(client_key, day_start)
);
