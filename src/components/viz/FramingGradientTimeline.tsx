"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { TracedCard } from "@/components/fx/TracedCard";

const groups = [
  { label: "Israeli right", color: "#f4a261", sources: ["channel_14_he", "ynet_he", "iltv_en", "times_of_israel_en"] },
  { label: "Israeli centrist", color: "#4ade80", sources: ["haaretz_en", "haaretz_he"] },
  { label: "Lebanese Arabic", color: "#3ee6c1", sources: ["almanar_ar", "al_mayadeen_ar", "al_jadeed_ar", "lbci_ar"] },
  { label: "Regional English", color: "#94a3b8", sources: ["cnn_en", "middle_east_eye_en", "al_jazeera_en"] },
];

const months = Array.from({ length: 49 }, (_, i) => new Date(Date.UTC(2022, 9 + i)).toISOString().slice(0, 7));
const events = [["2023-10", "Oct 7"], ["2024-09", "Pager attacks"], ["2024-11", "Ceasefire"]];
const left = 36;
const right = 26;
type Month = Record<string, { total: number; framing_per_1k: { terror_framing?: number } }>;
type Series = (number | null)[][];

export function FramingGradientTimeline() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [series, setSeries] = useState<Series | null>(null);
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      // Try Supabase-backed v3 route first, fall back to static JSON
      let rows: { source_id: string; month: string; total_messages: number; terror_framing_per_1k: number }[] | null = null;
      try {
        const v3 = await fetch("/api/v3/framing-monthly", { signal: controller.signal });
        if (v3.ok) {
          const data = await v3.json();
          if (Array.isArray(data) && data.length > 0) rows = data;
        }
      } catch { /* fall through */ }

      if (rows) {
        // Build month×source map from flat rows
        const byMonthSrc: Record<string, Record<string, number>> = {};
        for (const r of rows) {
          if (!byMonthSrc[r.month]) byMonthSrc[r.month] = {};
          byMonthSrc[r.month][r.source_id] = r.terror_framing_per_1k;
        }
        setSeries(groups.map(({ sources }) => months.map((month) => {
          const rates = sources.flatMap((key) => {
            const v = byMonthSrc[month]?.[key];
            return v != null ? [v] : [];
          });
          return rates.length ? rates.reduce((s, v) => s + v, 0) / rates.length : null;
        })));
        return;
      }

      // Static JSON fallback
      const response = await fetch("/data/framing-timeseries.json", { signal: controller.signal });
      if (!response.ok) throw new Error("Framing data unavailable");
      const { telegram }: { telegram: Record<string, Month> } = await response.json();
      setSeries(groups.map(({ sources }) => months.map((month) => {
        const rates = sources.flatMap((key) => {
          const source = telegram[month]?.[key];
          return source?.total > 0 ? [source.framing_per_1k.terror_framing ?? 0] : [];
        });
        return rates.length ? rates.reduce((sum, value) => sum + value, 0) / rates.length : null;
      })));
    }
    load().catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !series || !visible) return;
    const start = performance.now();
    let frame = 0;
    function render() {
      if (!canvas || !ctx || !series) return;
      const { width, height } = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const w = Math.round(width * dpr);
      const h = Math.round(height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const plot = width - left - right;
      if (plot <= 0) return;
      const x = (i: number) => left + plot * i / (months.length - 1);
      const y = (v: number) => height - 28 - (height - 78) * v / 200;
      ctx.font = "10px monospace";
      ctx.textAlign = "right";
      ctx.fillStyle = "#94a3b8";
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(148,163,184,0.2)";
      for (let v = 0; v <= 200; v += 50) {
        ctx.fillText(String(v), left - 6, y(v) + 3);
        ctx.beginPath();
        ctx.moveTo(left, y(v));
        ctx.lineTo(width - right, y(v));
        ctx.stroke();
      }
      ctx.textAlign = "center";
      months.forEach((month, i) => {
        if (i % (width < 600 ? 12 : 6) === 0) ctx.fillText(month, x(i), height - 8);
      });
      ctx.setLineDash([3, 5]);
      events.forEach(([month, label], i) => {
        const px = x(months.indexOf(month));
        const top = 12 + i * 15;
        ctx.fillText(label, px, top);
        ctx.beginPath();
        ctx.moveTo(px, top + 4);
        ctx.lineTo(px, y(0));
        ctx.stroke();
      });
      ctx.setLineDash([]);
      const progress = reduced ? 1 : Math.min(1, (performance.now() - start) / 1200);
      ctx.save();
      ctx.beginPath();
      ctx.rect(left, y(200) - 1, plot * progress, y(0) - y(200) + 2);
      ctx.clip();
      series.forEach((values, g) => {
        ctx.strokeStyle = groups[g].color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        values.forEach((value, i) => {
          if (value === null) return;
          if (values[i - 1] == null) ctx.moveTo(x(i), y(value));
          else ctx.lineTo(x(i), y(value));
        });
        ctx.stroke();
      });
      ctx.restore();
      cancelAnimationFrame(frame);
      if (progress < 1) frame = requestAnimationFrame(render);
    }
    const observer = new ResizeObserver(render);
    observer.observe(canvas);
    render();
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [series, visible, reduced]);

  return (
    <TracedCard traceColor="var(--primary)" className="p-4 md:p-6">
      <p className="font-mono text-sm md:text-base font-bold text-foreground">TERROR FRAMING PER 1,000 MESSAGES</p>
      <div className="my-4 flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs">
        {groups.map((group, index) => <span key={group.label} style={{ color: group.color }}>{group.label}{series && series[index].every(value => value === null) ? " · no monthly data" : ""}</span>)}
      </div>
      <motion.div className="relative" onViewportEnter={() => setVisible(true)} viewport={{ once: true }}>
        <canvas ref={canvasRef} role="img" aria-label="Monthly average terror-framing density by source group, October 2022 to October 2026"
          className="block h-[400px] md:h-[600px] w-full"
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const index = Math.round((e.clientX - rect.left - left) / (rect.width - left - right) * (months.length - 1));
            setHover(index >= 0 && index < months.length ? index : null);
          }}
          onPointerLeave={() => setHover(null)}
        />
        {!series && <p className="absolute inset-0 grid place-items-center font-mono text-xs text-muted-2">{failed ? "Framing data unavailable" : "Loading framing data…"}</p>}
        {series && hover !== null && (
          <div className={`pointer-events-none absolute top-16 rounded border border-white/10 bg-background p-3 font-mono text-xs ${hover < 24 ? "right-2" : "left-2"}`}>
            <p className="mb-1 text-foreground">{months[hover]}</p>
            {groups.map((group, i) => (
              <p key={group.label} style={{ color: group.color }}>{group.label} · {series[i][hover]?.toFixed(1) ?? "No data"}</p>
            ))}
          </div>
        )}
      </motion.div>
    </TracedCard>
  );
}
