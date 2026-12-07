-- TKO 1351 Team Ops & Zoom Team Chat Bot — Cloudflare D1 Schema

CREATE TABLE IF NOT EXISTS objectives (
  id TEXT PRIMARY KEY,
  subteam TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  owner TEXT DEFAULT '',
  mentor_ask TEXT DEFAULT '',
  due_session TEXT DEFAULT '',
  slot_ref TEXT DEFAULT '',
  created_by TEXT DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS handoffs (
  id TEXT PRIMARY KEY,
  from_subteam TEXT NOT NULL,
  to_subteam TEXT NOT NULL,
  title TEXT NOT NULL,
  due_session TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',
  owner TEXT DEFAULT '',
  created_by TEXT DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS decisions (
  id TEXT PRIMARY KEY,
  subteam TEXT NOT NULL,
  statement TEXT NOT NULL,
  rationale TEXT DEFAULT '',
  artifact_url TEXT DEFAULT '',
  decided_by TEXT DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS needs (
  id TEXT PRIMARY KEY,
  qty TEXT NOT NULL DEFAULT '1',
  part TEXT NOT NULL,
  slot_ref TEXT DEFAULT '',
  url TEXT DEFAULT '',
  subteam TEXT DEFAULT 'mech',
  status TEXT NOT NULL DEFAULT 'requested',
  requested_by TEXT DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS shifts (
  id TEXT PRIMARY KEY,
  subteam TEXT NOT NULL,
  done_text TEXT DEFAULT '',
  half_text TEXT DEFAULT '',
  hold_text TEXT DEFAULT '',
  author TEXT DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS slot_overrides (
  slot_id TEXT PRIMARY KEY,
  status TEXT DEFAULT '',
  battery_state TEXT DEFAULT '',
  note TEXT DEFAULT '',
  updated_by TEXT DEFAULT '',
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS chat_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source TEXT NOT NULL,
  channel TEXT NOT NULL,
  user_name TEXT DEFAULT '',
  command_text TEXT DEFAULT '',
  card_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_objectives_subteam ON objectives(subteam, status);
CREATE INDEX IF NOT EXISTS idx_handoffs_status ON handoffs(status);
CREATE INDEX IF NOT EXISTS idx_decisions_created ON decisions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_needs_status ON needs(status);
CREATE INDEX IF NOT EXISTS idx_chat_log_id ON chat_log(id DESC);
