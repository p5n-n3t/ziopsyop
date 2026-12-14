"use client";

import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TracedCard } from "@/components/fx/TracedCard";

interface SourceGroupData {
  total_messages: number;
  keyword_hits: number;
  coverage_rate_pct: number;
}

interface EventEntry {
  event_id: string;
  event_label: string;
  date_center: string;
  window_days: number;
  source_groups: Record<string, SourceGroupData>;
}

// Pairs to compare: [teal group key, amber group key]
const COMPARISON_PAIR: [string, string] = ["Lebanese (AR)", "Israeli (HE)"];

// Supplementary UNIFIL fact per event
const UNIFIL_FACTS: Record<string, string> = {
  jan26_2025_civilians: "24 civilians killed · UNIFIL documented",
  ceasefire_announcement: "Nov 27 ceasefire · 60-day US-brokered deal",
  pager_attacks: "~3,000 Hezbollah pagers/radios detonated",
  nasrallah_assassination: "Hezbollah SG Hassan Nasrallah killed · Sep 27 2024",
};

// Pattern labels
const PATTERN_LABELS: Record<string, { tag: string; color: string }> = {
  jan26_2025_civilians: { tag: "ACCOUNTABILITY BLACKOUT", color: "#ff4d5e" },
  ceasefire_announcement: { tag: "ACCOUNTABILITY GAP", color: "#f4a261" },
  pager_attacks: { tag: "BALANCED COVERAGE", color: "#94a3b8" },
  nasrallah_assassination: { tag: "ISRAELI WIN — BOTH COVERED", color: "#3ee6c1" },
};

const BAR_TEAL = "#3ee6c1";
const BAR_AMBER = "#f4a261";
const X_MAX_PCT = 15; // axis cap

export function EventCoverageComparison() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [events, setEvents] = useState<EventEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [dims, setDims] = useState({ w: 700, h: 520 });
  const [hovered, setHovered] = useState<{ eventIdx: number; group: string } | null>(null);
  const hoveredRef = useRef<typeof hovered>(null);
  const animDoneRef = useRef(false);
  const drawRef = useRef<((t: number) => void) | null>(null);
  const progressRef = useRef(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    fetch("/api/v3/event-coverage")
      .then((r) => r.json())
      .then((d: EventEntry[]) => {
        setEvents(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    const obs = new ResizeObserver((entries) => {
      const e = entries[0];
      if (e) {
        const w = e.contentRect.width;
        setDims({ w, h: Math.max(400, w * 0.65) });
      }
    });
    if (containerRef.current) obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!events.length) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = dims.w * dpr;
    canvas.height = dims.h * dpr;
    ctx.scale(dpr, dpr);

    const W = dims.w;
    const H = dims.h;
    const N = events.length;

    const MARGIN_TOP = 20;
    const MARGIN_BOTTOM = 36;
    const LABEL_H = 52; // header rows per event
    const BAR_H = Math.min(26, (H - MARGIN_TOP - MARGIN_BOTTOM - N * LABEL_H) / (N * 2 + N));
    const EVENT_H = LABEL_H + BAR_H * 2 + BAR_H * 0.7; // label + 2 bars + gap
    const LABEL_W = Math.min(170, W * 0.26);
    const MARGIN_RIGHT = 48;
    const chartW = W - LABEL_W - MARGIN_RIGHT;

    function draw(t: number) {
      ctx!.clearRect(0, 0, W, H);

      // X-axis ticks
      const ticks = [0, 2.5, 5, 7.5, 10, 12.5, 15];
      ctx!.font = `${Math.max(8, W * 0.011)}px monospace`;
      ctx!.textAlign = "center";
      ctx!.textBaseline = "top";
      ticks.forEach((v) => {
        const x = LABEL_W + (v / X_MAX_PCT) * chartW;
        ctx!.strokeStyle = "rgba(255,255,255,0.05)";
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.moveTo(x, MARGIN_TOP);
        ctx!.lineTo(x, H - MARGIN_BOTTOM);
        ctx!.stroke();
        ctx!.fillStyle = "rgba(255,255,255,0.25)";
        ctx!.fillText(`${v}%`, x, H - MARGIN_BOTTOM + 4);
      });

      events.forEach((ev, i) => {
        const tealGroup = COMPARISON_PAIR[0];
        const amberGroup = COMPARISON_PAIR[1];
        const tealData = ev.source_groups[tealGroup];
        const amberData = ev.source_groups[amberGroup];
        if (!tealData || !amberData) return;

        const baseY = MARGIN_TOP + i * (EVENT_H + 12);
        const isHovEvent = hoveredRef.current?.eventIdx === i;

        // Event label header
        const pattern = PATTERN_LABELS[ev.event_id];
        const unifil = UNIFIL_FACTS[ev.event_id] ?? "";

        ctx!.font = `bold ${Math.max(10, W * 0.014)}px "Space Grotesk", monospace`;
        ctx!.textAlign = "left";
        ctx!.textBaseline = "middle";
        ctx!.fillStyle = isHovEvent ? "#ffffff" : "rgba(255,255,255,0.75)";
        ctx!.fillText(ev.event_label, 0, baseY + 10);

        // UNIFIL badge
        ctx!.font = `${Math.max(8, W * 0.011)}px monospace`;
        ctx!.fillStyle = "rgba(255,255,255,0.35)";
        ctx!.fillText(unifil, 0, baseY + 26);

        // Pattern tag
        if (pattern) {
          ctx!.font = `bold ${Math.max(8, W * 0.011)}px monospace`;
          ctx!.fillStyle = pattern.color;
          ctx!.textAlign = "right";
          ctx!.fillText(`[ ${pattern.tag} ]`, W - 2, baseY + 10);
        }

        // Teal bar (Lebanese AR)
        const tealY = baseY + LABEL_H;
        const amberY = tealY + BAR_H + 4;

        const tealPct = Math.min(X_MAX_PCT, tealData.coverage_rate_pct);
        const amberPct = Math.min(X_MAX_PCT, amberData.coverage_rate_pct);

        // Animated bar widths
        const ease = t;
        const tealW = (tealPct / X_MAX_PCT) * chartW * ease;
        const amberW = (amberPct / X_MAX_PCT) * chartW * ease;

        const isHovTeal = isHovEvent && hoveredRef.current?.group === tealGroup;
        const isHovAmber = isHovEvent && hoveredRef.current?.group === amberGroup;

        // Teal bar
        const tealGrad = ctx!.createLinearGradient(LABEL_W, 0, LABEL_W + chartW, 0);
        tealGrad.addColorStop(0, BAR_TEAL + "ff");
        tealGrad.addColorStop(1, BAR_TEAL + "55");
        ctx!.fillStyle = tealGrad;
        ctx!.globalAlpha = isHovTeal ? 1 : 0.85;
        if (tealW > 0) {
          ctx!.beginPath();
          const r = Math.min(3, BAR_H / 2);
          ctx!.moveTo(LABEL_W + r, tealY);
          ctx!.lineTo(LABEL_W + tealW - r, tealY);
          ctx!.quadraticCurveTo(LABEL_W + tealW, tealY, LABEL_W + tealW, tealY + r);
          ctx!.lineTo(LABEL_W + tealW, tealY + BAR_H - r);
          ctx!.quadraticCurveTo(LABEL_W + tealW, tealY + BAR_H, LABEL_W + tealW - r, tealY + BAR_H);
          ctx!.lineTo(LABEL_W + r, tealY + BAR_H);
          ctx!.quadraticCurveTo(LABEL_W, tealY + BAR_H, LABEL_W, tealY + BAR_H - r);
          ctx!.lineTo(LABEL_W, tealY + r);
          ctx!.quadraticCurveTo(LABEL_W, tealY, LABEL_W + r, tealY);
          ctx!.closePath();
          ctx!.fill();
        }
        ctx!.globalAlpha = 1;

        // Amber bar
        const amberGrad = ctx!.createLinearGradient(LABEL_W, 0, LABEL_W + chartW, 0);
        amberGrad.addColorStop(0, BAR_AMBER + "ff");
        amberGrad.addColorStop(1, BAR_AMBER + "44");
        ctx!.fillStyle = amberGrad;
        ctx!.globalAlpha = isHovAmber ? 1 : 0.85;
        if (amberW > 0) {
          ctx!.beginPath();
          const r = Math.min(3, BAR_H / 2);
          ctx!.moveTo(LABEL_W + r, amberY);
          ctx!.lineTo(LABEL_W + amberW - r, amberY);
          ctx!.quadraticCurveTo(LABEL_W + amberW, amberY, LABEL_W + amberW, amberY + r);
          ctx!.lineTo(LABEL_W + amberW, amberY + BAR_H - r);
          ctx!.quadraticCurveTo(LABEL_W + amberW, amberY + BAR_H, LABEL_W + amberW - r, amberY + BAR_H);
          ctx!.lineTo(LABEL_W + r, amberY + BAR_H);
          ctx!.quadraticCurveTo(LABEL_W, amberY + BAR_H, LABEL_W, amberY + BAR_H - r);
          ctx!.lineTo(LABEL_W, amberY + r);
          ctx!.quadraticCurveTo(LABEL_W, amberY, LABEL_W + r, amberY);
          ctx!.closePath();
          ctx!.fill();
        }
        ctx!.globalAlpha = 1;

        // Bar labels (left side)
        ctx!.textAlign = "right";
        ctx!.textBaseline = "middle";
        ctx!.font = `${Math.max(8, W * 0.011)}px monospace`;
        ctx!.fillStyle = BAR_TEAL + "cc";
        ctx!.fillText("LEB AR", LABEL_W - 6, tealY + BAR_H / 2);
        ctx!.fillStyle = BAR_AMBER + "cc";
        ctx!.fillText("ISR HE", LABEL_W - 6, amberY + BAR_H / 2);

        // Value labels at bar end
        if (ease > 0.4) {
          ctx!.textAlign = "left";
          ctx!.font = `bold ${Math.max(9, W * 0.013)}px monospace`;
          if (tealW > 20) {
            ctx!.fillStyle = BAR_TEAL;
            ctx!.fillText(`${tealData.coverage_rate_pct.toFixed(1)}%`, LABEL_W + tealW + 4, tealY + BAR_H / 2);
          }
          if (amberW > 20) {
            ctx!.fillStyle = BAR_AMBER;
            ctx!.fillText(`${amberData.coverage_rate_pct.toFixed(1)}%`, LABEL_W + amberW + 4, amberY + BAR_H / 2);
          }
          // Gap annotation
          const gap = tealData.coverage_rate_pct - amberData.coverage_rate_pct;
          if (Math.abs(gap) > 1 && ease > 0.7) {
            const maxBarW = Math.max(tealW, amberW);
            const annotX = LABEL_W + maxBarW + 44;
            if (annotX < W - 10) {
              ctx!.font = `${Math.max(8, W * 0.011)}px monospace`;
              ctx!.fillStyle = gap > 0 ? BAR_TEAL + "aa" : BAR_AMBER + "aa";
              ctx!.textAlign = "left";
              const sign = gap > 0 ? "+" : "";
              ctx!.fillText(`${sign}${gap.toFixed(1)}pp`, annotX, tealY + BAR_H);
            }
          }
        }

        // Separator line
        const sepY = amberY + BAR_H + 10;
        ctx!.strokeStyle = "rgba(255,255,255,0.06)";
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.moveTo(0, sepY);
        ctx!.lineTo(W, sepY);
        ctx!.stroke();
      });

      // Legend
      const legendY = H - MARGIN_BOTTOM + 8;
      ctx!.font = `${Math.max(8, W * 0.011)}px monospace`;
      ctx!.textBaseline = "middle";
      ctx!.textAlign = "left";
      [[BAR_TEAL, "Lebanese (AR)"], [BAR_AMBER, "Israeli (HE)"]].forEach(([color, label], li) => {
        const lx = LABEL_W + li * 160;
        ctx!.fillStyle = color;
        ctx!.fillRect(lx, legendY - 4, 10, 8);
        ctx!.fillStyle = "rgba(255,255,255,0.4)";
        ctx!.fillText(label, lx + 14, legendY);
      });
    }

    const DURATION = 1200;
    let start: number | null = null;

    function animate(ts: number) {
      start ??= ts;
      const raw = Math.min((ts - start) / DURATION, 1);
      const ease = 1 - Math.pow(1 - raw, 3);
      progressRef.current = ease;
      draw(ease);
      if (raw < 1) rafRef.current = requestAnimationFrame(animate);
      else animDoneRef.current = true;
    }

    animDoneRef.current = false;
    drawRef.current = draw;
    rafRef.current = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(rafRef.current);
      drawRef.current = null;
    };
  }, [events, dims]);

  useEffect(() => {
    hoveredRef.current = hovered;
    if (animDoneRef.current && drawRef.current) drawRef.current(progressRef.current);
  }, [hovered]);

  function getHoverTarget(e: React.MouseEvent<HTMLCanvasElement>): typeof hovered {
    if (!events.length) return null;
    const rect = (e.target as HTMLCanvasElement).getBoundingClientRect();
    const my = e.clientY - rect.top;
    const MARGIN_TOP = 20;
    const LABEL_H = 52;
    const BAR_H = Math.min(26, (dims.h - MARGIN_TOP - 36 - events.length * LABEL_H) / (events.length * 2 + events.length));
    const EVENT_H = LABEL_H + BAR_H * 2 + BAR_H * 0.7;
    for (let i = 0; i < events.length; i++) {
      const baseY = MARGIN_TOP + i * (EVENT_H + 12);
      const tealY = baseY + LABEL_H;
      const amberY = tealY + BAR_H + 4;
      if (my >= tealY && my <= tealY + BAR_H) return { eventIdx: i, group: COMPARISON_PAIR[0] };
      if (my >= amberY && my <= amberY + BAR_H) return { eventIdx: i, group: COMPARISON_PAIR[1] };
    }
    return null;
  }

  // Key statistics for the strip
  const jan26 = events.find((e) => e.event_id === "jan26_2025_civilians");
  const pager = events.find((e) => e.event_id === "pager_attacks");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      <TracedCard traceColor="var(--primary)" className="p-4 md:p-6">
        <div className="mb-4 flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p className="font-mono text-[9px] tracking-[0.4em] text-primary mb-1">
              {"// EX-MW-05 — UNIFIL-VERIFIED COVERAGE GAPS"}
            </p>
            <p className="font-mono text-sm md:text-base font-bold text-foreground">
              FOUR EVENTS · TWO SIDES · ONE PATTERN
            </p>
          </div>
          {jan26 && pager && (
            <div className="flex gap-4 font-mono text-right text-[8px]">
              <div>
                <p className="text-xl font-bold text-primary leading-none">
                  {(
                    (jan26.source_groups["Lebanese (AR)"]?.coverage_rate_pct ?? 0) /
                    Math.max(0.01, jan26.source_groups["Israeli (HE)"]?.coverage_rate_pct ?? 0.01)
                  ).toFixed(0)}×
                </p>
                <p className="tracking-[0.15em] text-muted-2 mt-0.5">LEB/ISR · JAN 26</p>
              </div>
              <div>
                <p className="text-xl font-bold text-archive leading-none">
                  {(
                    (pager.source_groups["Israeli (HE)"]?.coverage_rate_pct ?? 0) /
                    Math.max(0.01, pager.source_groups["Lebanese (AR)"]?.coverage_rate_pct ?? 0.01)
                  ).toFixed(1)}×
                </p>
                <p className="tracking-[0.15em] text-muted-2 mt-0.5">ISR/LEB · PAGERS</p>
              </div>
            </div>
          )}
        </div>

        <p className="mb-4 text-xs text-muted leading-relaxed max-w-3xl">
          Four documented events. Independent baseline from UNIFIL. The question: when Israel does something
          that could be called a win, do both sides cover it equally? When Israel kills documented civilians,
          does one side disappear?
        </p>

        {loading ? (
          <div className="flex items-center justify-center" style={{ height: 300 }}>
            <p className="font-mono text-[10px] tracking-[0.3em] text-muted-2 animate-pulse">
              LOADING EVENT DATA...
            </p>
          </div>
        ) : (
          <div ref={containerRef} className="w-full">
            <canvas
              ref={canvasRef}
              style={{ width: "100%", height: dims.h }}
              onMouseMove={(e) => setHovered(getHoverTarget(e))}
              onMouseLeave={() => setHovered(null)}
              className="cursor-crosshair"
            />
          </div>
        )}

        <p className="mt-4 font-mono text-[9px] tracking-[0.15em] text-muted-2 leading-relaxed">
          METHODOLOGY: keyword hits / total messages in ±window days × 100. Source groups aggregate
          multiple channels. UNIFIL records used as event anchor — the coverage rate is measured
          from the same event date, not from one side&apos;s framing of when it happened.
        </p>
      </TracedCard>
    </motion.div>
  );
}
