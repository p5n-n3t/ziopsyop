-- ZI0PSY0P Part III — Aggregate tables migration
-- Paste this into Supabase Dashboard → SQL Editor → Run
-- Then hit: https://ziopsyop.me/api/migrate?token=zio-migrate-2026

CREATE TABLE IF NOT EXISTS source_metadata (
  source_id TEXT PRIMARY KEY,
  outlet TEXT NOT NULL,
  language TEXT NOT NULL,
  country TEXT NOT NULL,
  lean TEXT NOT NULL,
  total_messages INTEGER,
  total_words BIGINT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS source_framing_totals (
  source_id TEXT PRIMARY KEY,
  total_words BIGINT NOT NULL DEFAULT 0,
  terror_framing_per_1k_words REAL DEFAULT 0,
  civilian_casualties_per_1k_words REAL DEFAULT 0,
  human_shields_per_1k_words REAL DEFAULT 0,
  weapons_procurement_per_1k_words REAL DEFAULT 0,
  self_defense_per_1k_words REAL DEFAULT 0,
  unifil_per_1k_words REAL DEFAULT 0,
  resistance_framing_per_1k_words REAL DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS event_coverage_verified (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id TEXT NOT NULL,
  event_label TEXT NOT NULL,
  date_center DATE NOT NULL,
  window_days INTEGER DEFAULT 7,
  source_group TEXT NOT NULL,
  total_messages INTEGER DEFAULT 0,
  keyword_hits INTEGER DEFAULT 0,
  coverage_rate_pct REAL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, source_group)
);

CREATE TABLE IF NOT EXISTS framing_monthly (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  source_id TEXT NOT NULL,
  month TEXT NOT NULL,
  total_messages INTEGER NOT NULL DEFAULT 0,
  terror_framing_per_1k REAL DEFAULT 0,
  civilian_casualties_per_1k REAL DEFAULT 0,
  human_shields_per_1k REAL DEFAULT 0,
  weapons_procurement_per_1k REAL DEFAULT 0,
  resistance_framing_per_1k REAL DEFAULT 0,
  ceasefire_per_1k REAL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(source_id, month)
);

CREATE INDEX IF NOT EXISTS idx_framing_monthly_source ON framing_monthly(source_id);
CREATE INDEX IF NOT EXISTS idx_framing_monthly_month ON framing_monthly(month);
CREATE INDEX IF NOT EXISTS idx_event_coverage_event ON event_coverage_verified(event_id);
