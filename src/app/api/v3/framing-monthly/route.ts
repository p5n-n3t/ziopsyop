import { NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join } from "path";

const CORS = { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" };
const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function OPTIONS() {
  return new Response(null, { status: 204, headers: { ...CORS, "Access-Control-Allow-Methods": "GET" } });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sourceFilter = searchParams.get("source"); // optional ?source=channel_14_he,ynet_he
  const startMonth = searchParams.get("start");     // optional ?start=2024-01
  const endMonth = searchParams.get("end");         // optional ?end=2024-12

  if (SB_URL && SB_KEY) {
    try {
      let url = `${SB_URL}/rest/v1/framing_monthly?select=*&order=month.asc`;
      if (sourceFilter) url += `&source_id=in.(${sourceFilter})`;
      if (startMonth) url += `&month=gte.${startMonth}`;
      if (endMonth) url += `&month=lte.${endMonth}`;

      const res = await fetch(url, {
        headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "Range-Unit": "items", "Range": "0-9999" },
        next: { revalidate: 3600 },
      });
      if (res.ok) {
        const rows: Record<string, unknown>[] = await res.json();
        if (rows.length > 0) {
          return NextResponse.json(rows, { headers: { ...CORS, "X-Source": "supabase", "X-Count": String(rows.length) } });
        }
      }
    } catch { /* fall through */ }
  }

  // Fallback: JSON file (no filtering support in fallback)
  const raw = readFileSync(join(process.cwd(), "public", "data", "framing-monthly.json"), "utf-8");
  const all: Record<string, unknown>[] = JSON.parse(raw);
  const filtered = all.filter(r => {
    if (sourceFilter && !sourceFilter.split(",").includes(r.source_id as string)) return false;
    if (startMonth && (r.month as string) < startMonth) return false;
    if (endMonth && (r.month as string) > endMonth) return false;
    return true;
  });
  return NextResponse.json(filtered, { headers: { ...CORS, "X-Source": "json-file" } });
}
