import { NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join } from "path";

const CORS = { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" };
const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function OPTIONS() {
  return new Response(null, { status: 204, headers: { ...CORS, "Access-Control-Allow-Methods": "GET" } });
}

export async function GET() {
  if (SB_URL && SB_KEY) {
    try {
      const res = await fetch(`${SB_URL}/rest/v1/event_coverage_verified?select=*&order=date_center.asc`, {
        headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
        next: { revalidate: 3600 },
      });
      if (res.ok) {
        const rows: Record<string, unknown>[] = await res.json();
        if (rows.length > 0) {
          // Group by event_id to match /api/v2/event-coverage shape
          const events: Record<string, Record<string, unknown>> = {};
          for (const r of rows) {
            const eid = r.event_id as string;
            if (!events[eid]) {
              events[eid] = {
                event_id: eid,
                event_label: r.event_label,
                date_center: r.date_center,
                window_days: r.window_days,
                source_groups: {},
              };
            }
            (events[eid].source_groups as Record<string, unknown>)[r.source_group as string] = {
              total_messages: r.total_messages,
              keyword_hits: r.keyword_hits,
              coverage_rate_pct: r.coverage_rate_pct,
            };
          }
          return NextResponse.json(Object.values(events), { headers: { ...CORS, "X-Source": "supabase" } });
        }
      }
    } catch { /* fall through */ }
  }

  const raw = readFileSync(join(process.cwd(), "public", "data", "event-coverage.json"), "utf-8");
  return NextResponse.json(JSON.parse(raw), { headers: { ...CORS, "X-Source": "json-file" } });
}
