import { NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join } from "path";

const CORS = { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=86400" };

export function OPTIONS() {
  return new Response(null, { status: 204, headers: { ...CORS, "Access-Control-Allow-Methods": "GET" } });
}

export function GET() {
  try {
    const filePath = join(process.cwd(), "public", "data", "framing-per-word.json");
    const raw = readFileSync(filePath, "utf-8");
    const data = JSON.parse(raw);
    return NextResponse.json(data, { headers: CORS });
  } catch {
    return NextResponse.json({ error: "Data unavailable" }, { status: 503, headers: CORS });
  }
}
