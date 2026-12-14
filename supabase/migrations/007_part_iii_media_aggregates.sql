-- Part III media framing aggregates.
-- Additive migration. The existing media_events index is unchanged.

CREATE TABLE IF NOT EXISTS public.source_metadata (
  source_id text PRIMARY KEY,
  outlet text NOT NULL,
  language text NOT NULL,
  country text NOT NULL,
  lean text NOT NULL,
  total_messages integer,
  total_words bigint,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.source_framing_totals (
  source_id text PRIMARY KEY REFERENCES public.source_metadata(source_id) ON DELETE CASCADE,
  total_words bigint NOT NULL DEFAULT 0,
  terror_framing_per_1k_words real NOT NULL DEFAULT 0,
  civilian_casualties_per_1k_words real NOT NULL DEFAULT 0,
  human_shields_per_1k_words real NOT NULL DEFAULT 0,
  weapons_procurement_per_1k_words real NOT NULL DEFAULT 0,
  self_defense_per_1k_words real NOT NULL DEFAULT 0,
  unifil_per_1k_words real NOT NULL DEFAULT 0,
  resistance_framing_per_1k_words real NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.event_coverage_verified (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id text NOT NULL,
  event_label text NOT NULL,
  date_center date NOT NULL,
  window_days integer NOT NULL DEFAULT 7 CHECK (window_days > 0),
  source_group text NOT NULL,
  total_messages integer NOT NULL DEFAULT 0 CHECK (total_messages >= 0),
  keyword_hits integer NOT NULL DEFAULT 0 CHECK (keyword_hits >= 0),
  coverage_rate_pct real NOT NULL DEFAULT 0 CHECK (coverage_rate_pct >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_id, source_group)
);

CREATE TABLE IF NOT EXISTS public.framing_monthly (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id text NOT NULL REFERENCES public.source_metadata(source_id) ON DELETE CASCADE,
  month text NOT NULL CHECK (month ~ '^[0-9]{4}-[0-9]{2}$'),
  total_messages integer NOT NULL DEFAULT 0 CHECK (total_messages >= 0),
  terror_framing_per_1k real NOT NULL DEFAULT 0,
  civilian_casualties_per_1k real NOT NULL DEFAULT 0,
  human_shields_per_1k real NOT NULL DEFAULT 0,
  weapons_procurement_per_1k real NOT NULL DEFAULT 0,
  resistance_framing_per_1k real NOT NULL DEFAULT 0,
  ceasefire_per_1k real NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source_id, month)
);

CREATE INDEX IF NOT EXISTS idx_source_framing_totals_updated
  ON public.source_framing_totals (updated_at);
CREATE INDEX IF NOT EXISTS idx_framing_monthly_source_month
  ON public.framing_monthly (source_id, month);
CREATE INDEX IF NOT EXISTS idx_event_coverage_verified_event_date
  ON public.event_coverage_verified (event_id, date_center);

ALTER TABLE public.source_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.source_framing_totals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_coverage_verified ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.framing_monthly ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.source_metadata FROM anon, authenticated;
REVOKE ALL ON TABLE public.source_framing_totals FROM anon, authenticated;
REVOKE ALL ON TABLE public.event_coverage_verified FROM anon, authenticated;
REVOKE ALL ON TABLE public.framing_monthly FROM anon, authenticated;
GRANT SELECT ON TABLE public.source_metadata TO service_role;
GRANT SELECT ON TABLE public.source_framing_totals TO service_role;
GRANT SELECT ON TABLE public.event_coverage_verified TO service_role;
GRANT SELECT ON TABLE public.framing_monthly TO service_role;

