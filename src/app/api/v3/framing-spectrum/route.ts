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
  // Try Supabase first
  if (SB_URL && SB_KEY) {
    try {
      const res = await fetch(`${SB_URL}/rest/v1/source_framing_totals?select=*&order=terror_framing_per_1k_words.desc`, {
        headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
        next: { revalidate: 3600 },
      });
      if (res.ok) {
        const rows: Record<string, unknown>[] = await res.json();
        if (rows.length > 0) {
          // Reshape to match existing /api/v2/ format
          const shaped: Record<string, Record<string, number>> = {};
          for (const r of rows) {
            shaped[r.source_id as string] = {
              total_words: r.total_words as number,
              terror_framing: r.terror_framing_per_1k_words as number,
              civilian_casualties: r.civilian_casualties_per_1k_words as number,
              human_shields: r.human_shields_per_1k_words as number,
              weapons_procurement: r.weapons_procurement_per_1k_words as number,
              self_defense: r.self_defense_per_1k_words as number,
              unifil: r.unifil_per_1k_words as number,
              resistance_framing: r.resistance_framing_per_1k_words as number,
            };
          }
          return NextResponse.json(shaped, { headers: { ...CORS, "X-Source": "supabase" } });
        }
      }
    } catch { /* fall through to JSON file */ }
  }

  // Fallback: JSON file
  const raw = readFileSync(join(process.cwd(), "public", "data", "framing-per-word.json"), "utf-8");
  return NextResponse.json(JSON.parse(raw), { headers: { ...CORS, "X-Source": "json-file" } });
}
