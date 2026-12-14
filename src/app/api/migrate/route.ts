import { NextResponse } from "next/server";

// One-time migration endpoint — creates aggregate tables and inserts pre-computed data.
// Secured by a secret token. Hit once, then disable or delete this file.
// Usage: GET /api/migrate?token=YOUR_SECRET

const MIGRATION_TOKEN = process.env.MIGRATION_TOKEN ?? "zio-migrate-2026";
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const headers = {
  apikey: SERVICE_KEY,
  Authorization: `Bearer ${SERVICE_KEY}`,
  "Content-Type": "application/json",
  Prefer: "return=minimal",
};

async function rpc(fn: string, body: Record<string, unknown>) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  const text = await res.text();
  return { ok: res.ok, status: res.status, body: text };
}

async function insert(table: string, rows: Record<string, unknown>[]) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: "POST",
    headers: { ...headers, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(rows),
  });
  const text = await res.text();
  return { ok: res.ok, status: res.status, body: text, table, count: rows.length };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  if (searchParams.get("token") !== MIGRATION_TOKEN) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const log: string[] = [];

  // ── 1. Create tables via DDL helper (call existing RPC if available) ──────
  // We use the supabase-js approach: insert with upsert to auto-create if needed.
  // Tables must be pre-created via Supabase Dashboard SQL or migration file.
  // This route handles DATA insertion only.

  // ── 2. Source metadata ───────────────────────────────────────────────────
  const sources = [
    { source_id: "channel_14_he", outlet: "Channel 14", language: "he", country: "IL", lean: "right", total_messages: 93654, total_words: 2356822 },
    { source_id: "ynet_he", outlet: "Ynet", language: "he", country: "IL", lean: "right", total_messages: 46425, total_words: 614055 },
    { source_id: "haaretz_en", outlet: "Haaretz English", language: "en", country: "IL", lean: "centrist", total_messages: 22774, total_words: 1095000 },
    { source_id: "haaretz_he", outlet: "Haaretz Hebrew", language: "he", country: "IL", lean: "centrist", total_messages: 12698, total_words: 262000 },
    { source_id: "times_of_israel_en", outlet: "Times of Israel", language: "en", country: "IL", lean: "right", total_messages: 9140, total_words: 269016 },
    { source_id: "iltv_en", outlet: "ILTV", language: "en", country: "IL", lean: "right", total_messages: 6167, total_words: 356931 },
    { source_id: "almanar_ar", outlet: "Al-Manar Arabic", language: "ar", country: "LB", lean: "resistance", total_messages: 146142, total_words: 3685938 },
    { source_id: "almanar_en", outlet: "Al-Manar English", language: "en", country: "LB", lean: "resistance", total_messages: 31935, total_words: 571881 },
    { source_id: "al_mayadeen_ar", outlet: "Al Mayadeen Arabic", language: "ar", country: "LB", lean: "resistance", total_messages: 62311, total_words: 1929293 },
    { source_id: "al_mayadeen_en", outlet: "Al Mayadeen English", language: "en", country: "LB", lean: "resistance", total_messages: 23942, total_words: 2059519 },
    { source_id: "al_jadeed_ar", outlet: "Al Jadeed", language: "ar", country: "LB", lean: "regional", total_messages: 166350, total_words: 3576140 },
    { source_id: "lbci_ar", outlet: "LBCI", language: "ar", country: "LB", lean: "regional", total_messages: 193856, total_words: 3864536 },
    { source_id: "al_jazeera_en", outlet: "Al Jazeera English", language: "en", country: "QA", lean: "intl", total_messages: 10340, total_words: 282534 },
    { source_id: "cnn_en", outlet: "CNN", language: "en", country: "US", lean: "intl", total_messages: 190863, total_words: 5221958 },
    { source_id: "middle_east_eye_en", outlet: "Middle East Eye", language: "en", country: "UK", lean: "intl", total_messages: 17198, total_words: 1546332 },
  ];
  const r1 = await insert("source_metadata", sources);
  log.push(`source_metadata: ${r1.ok ? "OK" : r1.status + " " + r1.body}`);

  // ── 3. Source framing totals ─────────────────────────────────────────────
  const framingTotals = [
    { source_id: "channel_14_he", total_words: 2356822, terror_framing_per_1k_words: 1.51, civilian_casualties_per_1k_words: 0.14, human_shields_per_1k_words: 0.0, weapons_procurement_per_1k_words: 0.03, self_defense_per_1k_words: 0.0, unifil_per_1k_words: 0.0, resistance_framing_per_1k_words: 0.0 },
    { source_id: "ynet_he", total_words: 614055, terror_framing_per_1k_words: 1.61, civilian_casualties_per_1k_words: 0.14, human_shields_per_1k_words: 0.0, weapons_procurement_per_1k_words: 0.1, self_defense_per_1k_words: 0.0, unifil_per_1k_words: 0.0, resistance_framing_per_1k_words: 0.0 },
    { source_id: "haaretz_en", total_words: 1095000, terror_framing_per_1k_words: 0.52, civilian_casualties_per_1k_words: 0.03, human_shields_per_1k_words: 0.02, weapons_procurement_per_1k_words: 0.0, self_defense_per_1k_words: 0.02, unifil_per_1k_words: 0.02, resistance_framing_per_1k_words: 0.03 },
    { source_id: "haaretz_he", total_words: 262000, terror_framing_per_1k_words: 0.71, civilian_casualties_per_1k_words: 0.01, human_shields_per_1k_words: 0.0, weapons_procurement_per_1k_words: 0.01, self_defense_per_1k_words: 0.01, unifil_per_1k_words: 0.0, resistance_framing_per_1k_words: 0.01 },
    { source_id: "times_of_israel_en", total_words: 269016, terror_framing_per_1k_words: 1.14, civilian_casualties_per_1k_words: 0.04, human_shields_per_1k_words: 0.02, weapons_procurement_per_1k_words: 0.1, self_defense_per_1k_words: 0.04, unifil_per_1k_words: 0.01, resistance_framing_per_1k_words: 0.05 },
    { source_id: "iltv_en", total_words: 356931, terror_framing_per_1k_words: 2.5, civilian_casualties_per_1k_words: 0.03, human_shields_per_1k_words: 0.04, weapons_procurement_per_1k_words: 0.08, self_defense_per_1k_words: 0.0, unifil_per_1k_words: 0.0, resistance_framing_per_1k_words: 0.11 },
    { source_id: "almanar_ar", total_words: 3685938, terror_framing_per_1k_words: 0.07, civilian_casualties_per_1k_words: 1.36, human_shields_per_1k_words: 0.0, weapons_procurement_per_1k_words: 0.0, self_defense_per_1k_words: 0.0, unifil_per_1k_words: 0.0, resistance_framing_per_1k_words: 0.53 },
    { source_id: "almanar_en", total_words: 571881, terror_framing_per_1k_words: 0.24, civilian_casualties_per_1k_words: 0.04, human_shields_per_1k_words: 0.01, weapons_procurement_per_1k_words: 0.13, self_defense_per_1k_words: 0.0, unifil_per_1k_words: 0.0, resistance_framing_per_1k_words: 8.75 },
    { source_id: "al_mayadeen_ar", total_words: 1929293, terror_framing_per_1k_words: 0.13, civilian_casualties_per_1k_words: 0.76, human_shields_per_1k_words: 0.0, weapons_procurement_per_1k_words: 0.01, self_defense_per_1k_words: 0.0, unifil_per_1k_words: 0.0, resistance_framing_per_1k_words: 0.35 },
    { source_id: "al_mayadeen_en", total_words: 2059519, terror_framing_per_1k_words: 0.24, civilian_casualties_per_1k_words: 0.04, human_shields_per_1k_words: 0.01, weapons_procurement_per_1k_words: 0.08, self_defense_per_1k_words: 0.0, unifil_per_1k_words: 0.0, resistance_framing_per_1k_words: 1.31 },
    { source_id: "al_jadeed_ar", total_words: 3576140, terror_framing_per_1k_words: 0.06, civilian_casualties_per_1k_words: 0.43, human_shields_per_1k_words: 0.0, weapons_procurement_per_1k_words: 0.0, self_defense_per_1k_words: 0.0, unifil_per_1k_words: 0.0, resistance_framing_per_1k_words: 0.2 },
    { source_id: "lbci_ar", total_words: 3864536, terror_framing_per_1k_words: 0.1, civilian_casualties_per_1k_words: 0.46, human_shields_per_1k_words: 0.0, weapons_procurement_per_1k_words: 0.0, self_defense_per_1k_words: 0.0, unifil_per_1k_words: 0.0, resistance_framing_per_1k_words: 0.1 },
    { source_id: "al_jazeera_en", total_words: 282534, terror_framing_per_1k_words: 0.22, civilian_casualties_per_1k_words: 0.01, human_shields_per_1k_words: 0.0, weapons_procurement_per_1k_words: 0.05, self_defense_per_1k_words: 0.0, unifil_per_1k_words: 0.0, resistance_framing_per_1k_words: 0.03 },
    { source_id: "cnn_en", total_words: 5221958, terror_framing_per_1k_words: 0.19, civilian_casualties_per_1k_words: 0.01, human_shields_per_1k_words: 0.0, weapons_procurement_per_1k_words: 0.02, self_defense_per_1k_words: 0.0, unifil_per_1k_words: 0.0, resistance_framing_per_1k_words: 0.03 },
    { source_id: "middle_east_eye_en", total_words: 1546332, terror_framing_per_1k_words: 0.33, civilian_casualties_per_1k_words: 0.04, human_shields_per_1k_words: 0.02, weapons_procurement_per_1k_words: 0.05, self_defense_per_1k_words: 0.0, unifil_per_1k_words: 0.0, resistance_framing_per_1k_words: 0.14 },
  ];
  const r2 = await insert("source_framing_totals", framingTotals);
  log.push(`source_framing_totals: ${r2.ok ? "OK" : r2.status + " " + r2.body}`);

  // ── 4. Event coverage ────────────────────────────────────────────────────
  const eventRows = [
    { event_id: "jan26_2025_civilians", event_label: "IDF kills 24 Lebanese civilians (Jan 26, 2025)", date_center: "2025-01-26", window_days: 7, source_group: "Israeli (HE)", total_messages: 2181, keyword_hits: 3, coverage_rate_pct: 0.1 },
    { event_id: "jan26_2025_civilians", event_label: "IDF kills 24 Lebanese civilians (Jan 26, 2025)", date_center: "2025-01-26", window_days: 7, source_group: "Israeli (EN)", total_messages: 214, keyword_hits: 1, coverage_rate_pct: 0.5 },
    { event_id: "jan26_2025_civilians", event_label: "IDF kills 24 Lebanese civilians (Jan 26, 2025)", date_center: "2025-01-26", window_days: 7, source_group: "Lebanese (AR)", total_messages: 6173, keyword_hits: 394, coverage_rate_pct: 6.4 },
    { event_id: "jan26_2025_civilians", event_label: "IDF kills 24 Lebanese civilians (Jan 26, 2025)", date_center: "2025-01-26", window_days: 7, source_group: "Lebanese (EN)", total_messages: 819, keyword_hits: 11, coverage_rate_pct: 1.3 },
    { event_id: "jan26_2025_civilians", event_label: "IDF kills 24 Lebanese civilians (Jan 26, 2025)", date_center: "2025-01-26", window_days: 7, source_group: "Regional (AR)", total_messages: 779, keyword_hits: 23, coverage_rate_pct: 3.0 },
    { event_id: "ceasefire_announcement", event_label: "Nov 27, 2024 ceasefire announcement", date_center: "2024-11-27", window_days: 3, source_group: "Israeli (HE)", total_messages: 977, keyword_hits: 28, coverage_rate_pct: 2.9 },
    { event_id: "ceasefire_announcement", event_label: "Nov 27, 2024 ceasefire announcement", date_center: "2024-11-27", window_days: 3, source_group: "Israeli (EN)", total_messages: 72, keyword_hits: 22, coverage_rate_pct: 30.6 },
    { event_id: "ceasefire_announcement", event_label: "Nov 27, 2024 ceasefire announcement", date_center: "2024-11-27", window_days: 3, source_group: "Lebanese (AR)", total_messages: 4136, keyword_hits: 346, coverage_rate_pct: 8.4 },
    { event_id: "ceasefire_announcement", event_label: "Nov 27, 2024 ceasefire announcement", date_center: "2024-11-27", window_days: 3, source_group: "Lebanese (EN)", total_messages: 417, keyword_hits: 76, coverage_rate_pct: 18.2 },
    { event_id: "ceasefire_announcement", event_label: "Nov 27, 2024 ceasefire announcement", date_center: "2024-11-27", window_days: 3, source_group: "Regional (AR)", total_messages: 429, keyword_hits: 81, coverage_rate_pct: 18.9 },
    { event_id: "pager_attacks", event_label: "Pager/walkie-talkie attacks (Sep 17-18, 2024)", date_center: "2024-09-17", window_days: 3, source_group: "Israeli (HE)", total_messages: 806, keyword_hits: 104, coverage_rate_pct: 12.9 },
    { event_id: "pager_attacks", event_label: "Pager/walkie-talkie attacks (Sep 17-18, 2024)", date_center: "2024-09-17", window_days: 3, source_group: "Israeli (EN)", total_messages: 44, keyword_hits: 12, coverage_rate_pct: 27.3 },
    { event_id: "pager_attacks", event_label: "Pager/walkie-talkie attacks (Sep 17-18, 2024)", date_center: "2024-09-17", window_days: 3, source_group: "Lebanese (AR)", total_messages: 3403, keyword_hits: 160, coverage_rate_pct: 4.7 },
    { event_id: "pager_attacks", event_label: "Pager/walkie-talkie attacks (Sep 17-18, 2024)", date_center: "2024-09-17", window_days: 3, source_group: "Lebanese (EN)", total_messages: 391, keyword_hits: 78, coverage_rate_pct: 19.9 },
    { event_id: "pager_attacks", event_label: "Pager/walkie-talkie attacks (Sep 17-18, 2024)", date_center: "2024-09-17", window_days: 3, source_group: "Regional (AR)", total_messages: 491, keyword_hits: 33, coverage_rate_pct: 6.7 },
    { event_id: "nasrallah_assassination", event_label: "Nasrallah assassination, Dahieh strikes (Sep 27, 2024)", date_center: "2024-09-27", window_days: 3, source_group: "Israeli (HE)", total_messages: 971, keyword_hits: 132, coverage_rate_pct: 13.6 },
    { event_id: "nasrallah_assassination", event_label: "Nasrallah assassination, Dahieh strikes (Sep 27, 2024)", date_center: "2024-09-27", window_days: 3, source_group: "Israeli (EN)", total_messages: 104, keyword_hits: 25, coverage_rate_pct: 24.0 },
    { event_id: "nasrallah_assassination", event_label: "Nasrallah assassination, Dahieh strikes (Sep 27, 2024)", date_center: "2024-09-27", window_days: 3, source_group: "Lebanese (AR)", total_messages: 4805, keyword_hits: 510, coverage_rate_pct: 10.6 },
    { event_id: "nasrallah_assassination", event_label: "Nasrallah assassination, Dahieh strikes (Sep 27, 2024)", date_center: "2024-09-27", window_days: 3, source_group: "Lebanese (EN)", total_messages: 517, keyword_hits: 85, coverage_rate_pct: 16.4 },
    { event_id: "nasrallah_assassination", event_label: "Nasrallah assassination, Dahieh strikes (Sep 27, 2024)", date_center: "2024-09-27", window_days: 3, source_group: "Regional (AR)", total_messages: 442, keyword_hits: 76, coverage_rate_pct: 17.2 },
  ];
  const r3 = await insert("event_coverage_verified", eventRows);
  log.push(`event_coverage_verified: ${r3.ok ? "OK" : r3.status + " " + r3.body}`);

  // ── 5. Framing monthly (insert in batches of 50) ──────────────────────────
  try {
    const monthlyUrl = new URL("/data/framing-monthly.json", SUPABASE_URL.replace("supabase.co", "ziopsyop.me").replace("elzmcmpinigpthnklhgj.", "").replace("https://", "https://www."));
    // Fallback: read from public path
    const origin = "https://www.ziopsyop.me";
    const monthlyRes = await fetch(`${origin}/data/framing-monthly.json`);
    if (monthlyRes.ok) {
      const monthly: Record<string, unknown>[] = await monthlyRes.json();
      // Insert in batches of 100
      const batchSize = 100;
      let inserted = 0;
      for (let i = 0; i < monthly.length; i += batchSize) {
        const batch = monthly.slice(i, i + batchSize);
        const r = await insert("framing_monthly", batch);
        if (r.ok) inserted += batch.length;
      }
      log.push(`framing_monthly: ${inserted}/${monthly.length} rows OK`);
    } else {
      log.push(`framing_monthly: skipped (${monthlyRes.status})`);
    }
  } catch (e) {
    log.push(`framing_monthly: error ${e}`);
  }

  return NextResponse.json({
    status: "complete",
    log,
    tables: ["source_metadata", "source_framing_totals", "event_coverage_verified", "framing_monthly"],
    note: "Tables must be pre-created via Supabase Dashboard SQL. See /api/migrate/schema.sql",
  });
}
