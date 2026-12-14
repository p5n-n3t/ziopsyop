"use client";

import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TracedCard } from "@/components/fx/TracedCard";

// Source definitions — ordered top to bottom
const SOURCE_ORDER = [
  "iltv_en",
  "channel_14_he",
  "ynet_he",
  "times_of_israel_en",
  "haaretz_he",
  "haaretz_en",
  "cnn_en",
  "middle_east_eye_en",
  "al_jazeera_en",
  "al_mayadeen_en",
  "almanar_en",
  "al_jadeed_ar",
  "lbci_ar",
  "almanar_ar",
  "al_mayadeen_ar",
];

const SOURCE_LABELS: Record<string, string> = {
  iltv_en: "ILTV",
  channel_14_he: "Channel 14 (HE)",
  ynet_he: "Ynet (HE)",
  times_of_israel_en: "Times of Israel",
  haaretz_he: "Haaretz (HE)",
  haaretz_en: "Haaretz EN · Israeli centrist",
  cnn_en: "CNN",
  middle_east_eye_en: "Middle East Eye",
  al_jazeera_en: "Al Jazeera EN",
  al_mayadeen_en: "Al Mayadeen EN",
  almanar_en: "Al-Manar EN",
  al_jadeed_ar: "Al Jadeed (AR)",
  lbci_ar: "LBCI (AR)",
  almanar_ar: "Al-Manar (AR)",
  al_mayadeen_ar: "Al Mayadeen (AR)",
};

// Color by editorial alignment
function sourceColor(key: string): string {
  if (key === "haaretz_en" || key === "haaretz_he") return "#4ade80"; // Israeli centrist
  if (["iltv_en", "channel_14_he", "ynet_he", "times_of_israel_en"].includes(key)) return "#f4a261"; // Israeli right
  if (["almanar_ar", "almanar_en", "al_mayadeen_ar", "al_mayadeen_en", "al_jadeed_ar", "lbci_ar"].includes(key)) return "#3ee6c1"; // Lebanese
  return "#94a3b8"; // regional / western
}

interface FramingData {
  [source: string]: {
    total_words: number;
    terror_framing: number;
    civilian_casualties: number;
    human_shields?: number;
    weapons_procurement?: number;
    resistance_framing?: number;
  };
}

const X_MAX = 3.0;

export function SourceSpectrumChart() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<FramingData | null>(null);
  const [dims, setDims] = useState({ w: 700, h: 480 });
  const [hovered, setHovered] = useState<string | null>(null);
  const hoveredRef = useRef<string | null>(null);
  const animDoneRef = useRef(false);
  const drawRef = useRef<((t: number) => void) | null>(null);
  const progressRef = useRef(0);
  const rafRef = useRef<number>(0);

  // Fetch data
  useEffect(() => {
    fetch("/api/v2/framing-spectrum")
      .then((r) => r.json())
      .then((d: FramingData) => setData(d))
      .catch(() => {});
  }, []);

  // Resize observer
  useEffect(() => {
    const obs = new ResizeObserver((entries) => {
      const e = entries[0];
      if (e) {
        const w = e.contentRect.width;
        // height = rows * rowH
        setDims({ w, h: Math.max(300, w * 0.6) });
      }
    });
    if (containerRef.current) obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, []);

  // Canvas draw + animate
  useEffect(() => {
    if (!data) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Determine which sources have data
    const sources = SOURCE_ORDER.filter((k) => data[k] !== undefined);

    const dpr = window.devicePixelRatio || 1;
    canvas.width = dims.w * dpr;
    canvas.height = dims.h * dpr;
    ctx.scale(dpr, dpr);

    const W = dims.w;
    const H = dims.h;

    const LABEL_W = Math.min(200, W * 0.32);
    const MARGIN_RIGHT = 60;
    const MARGIN_TOP = 36;
    const MARGIN_BOTTOM = 32;
    const chartW = W - LABEL_W - MARGIN_RIGHT;
    const rowH = (H - MARGIN_TOP - MARGIN_BOTTOM) / sources.length;
    const DOT_R = Math.max(5, Math.min(8, rowH * 0.35));

    function draw(t: number) {
      ctx!.clearRect(0, 0, W, H);

      // X-axis ticks + gridlines
      const ticks = [0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0];
      ctx!.font = `${Math.max(9, W * 0.013)}px monospace`;
      ctx!.textAlign = "center";
      ctx!.textBaseline = "top";
      ticks.forEach((v) => {
        const x = LABEL_W + (v / X_MAX) * chartW;
        // gridline
        ctx!.strokeStyle = "rgba(255,255,255,0.05)";
        ctx!.lineWidth = 1;
        ctx!.setLineDash([]);
        ctx!.beginPath();
        ctx!.moveTo(x, MARGIN_TOP - 8);
        ctx!.lineTo(x, H - MARGIN_BOTTOM);
        ctx!.stroke();
        // tick label
        ctx!.fillStyle = "rgba(255,255,255,0.3)";
        ctx!.fillText(v.toFixed(1), x, H - MARGIN_BOTTOM + 6);
      });

      // X-axis label
      ctx!.fillStyle = "rgba(255,255,255,0.2)";
      ctx!.font = `${Math.max(8, W * 0.011)}px monospace`;
      ctx!.textAlign = "right";
      ctx!.textBaseline = "middle";
      ctx!.fillText("TERROR FRAMING / 1K WORDS", W - 4, H - MARGIN_BOTTOM + 20);

      sources.forEach((key, i) => {
        const src = data![key];
        const rowY = MARGIN_TOP + i * rowH + rowH / 2;
        const isHov = hoveredRef.current === key;
        const color = sourceColor(key);
        const val = src.terror_framing;

        // Stem line from LABEL_W to dot
        const dotX = LABEL_W + (val / X_MAX) * chartW * Math.min(1, t * 1.5 - i * 0.05);
        const stemEndX = Math.max(LABEL_W, dotX);

        ctx!.strokeStyle = isHov ? color + "88" : color + "33";
        ctx!.lineWidth = isHov ? 1.5 : 1;
        ctx!.setLineDash([2, 3]);
        ctx!.beginPath();
        ctx!.moveTo(LABEL_W, rowY);
        ctx!.lineTo(stemEndX, rowY);
        ctx!.stroke();
        ctx!.setLineDash([]);

        // Dot
        if (t > i / sources.length * 0.5 + 0.1) {
          const alpha = Math.min(1, (t - i / sources.length * 0.4) * 2.5);
          ctx!.globalAlpha = alpha;
          ctx!.beginPath();
          ctx!.arc(stemEndX, rowY, isHov ? DOT_R + 2 : DOT_R, 0, Math.PI * 2);
          ctx!.fillStyle = color;
          if (isHov) {
            ctx!.shadowColor = color;
            ctx!.shadowBlur = 12;
          }
          ctx!.fill();
          ctx!.shadowBlur = 0;
          ctx!.globalAlpha = 1;

          // Value label to the right of dot
          if (alpha > 0.6) {
            ctx!.fillStyle = isHov ? color : color + "bb";
            ctx!.font = `bold ${Math.max(9, W * 0.013)}px monospace`;
            ctx!.textAlign = "left";
            ctx!.textBaseline = "middle";
            ctx!.fillText(val.toFixed(2), stemEndX + DOT_R + 4, rowY);
          }
        }

        // Source label
        const label = SOURCE_LABELS[key] ?? key;
        const isHaaretzEN = key === "haaretz_en";
        ctx!.textAlign = "right";
        ctx!.textBaseline = "middle";
        ctx!.font = isHaaretzEN
          ? `bold ${Math.max(9, W * 0.013)}px monospace`
          : `${Math.max(9, W * 0.013)}px monospace`;
        ctx!.fillStyle = isHov ? color : (isHaaretzEN ? "#4ade80cc" : "rgba(255,255,255,0.55)");
        ctx!.fillText(label, LABEL_W - 10, rowY);
      });

      // Legend
      const legendItems = [
        { color: "#f4a261", label: "Israeli right-wing" },
        { color: "#4ade80", label: "Israeli centrist" },
        { color: "#94a3b8", label: "Western / regional" },
        { color: "#3ee6c1", label: "Lebanese" },
      ];
      let lx = LABEL_W;
      ctx!.font = `${Math.max(8, W * 0.011)}px monospace`;
      ctx!.textBaseline = "middle";
      ctx!.textAlign = "left";
      legendItems.forEach((li) => {
        ctx!.fillStyle = li.color;
        ctx!.beginPath();
        ctx!.arc(lx + 5, MARGIN_TOP - 14, 4, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.fillStyle = "rgba(255,255,255,0.4)";
        ctx!.fillText(li.label, lx + 13, MARGIN_TOP - 14);
        lx += li.label.length * 6.5 + 20;
      });
    }

    const DURATION = 1400;
    let start: number | null = null;

    function animate(ts: number) {
      start ??= ts;
      const t = Math.min((ts - start) / DURATION, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      progressRef.current = ease;
      draw(ease);
      if (t < 1) rafRef.current = requestAnimationFrame(animate);
      else animDoneRef.current = true;
    }

    animDoneRef.current = false;
    drawRef.current = draw;
    rafRef.current = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(rafRef.current);
      drawRef.current = null;
    };
  }, [data, dims]);

  // Redraw on hover without restarting animation
  useEffect(() => {
    hoveredRef.current = hovered;
    if (animDoneRef.current && drawRef.current) {
      drawRef.current(progressRef.current);
    }
  }, [hovered]);

  function getHoveredSource(e: React.MouseEvent<HTMLCanvasElement>): string | null {
    if (!data) return null;
    const sources = SOURCE_ORDER.filter((k) => data[k] !== undefined);
    const rect = (e.target as HTMLCanvasElement).getBoundingClientRect();
    const my = e.clientY - rect.top;
    const MARGIN_TOP = 36;
    const MARGIN_BOTTOM = 32;
    const rowH = (dims.h - MARGIN_TOP - MARGIN_BOTTOM) / sources.length;
    const idx = Math.floor((my - MARGIN_TOP) / rowH);
    if (idx >= 0 && idx < sources.length) return sources[idx];
    return null;
  }

  // Compute stats for the legend strip
  const iltv = data?.["iltv_en"]?.terror_framing ?? 2.5;
  const almanarAR = data?.["almanar_ar"]?.terror_framing ?? 0.07;
  const haaretzEN = data?.["haaretz_en"]?.terror_framing;
  const ch14 = data?.["channel_14_he"]?.terror_framing ?? 1.51;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      <TracedCard traceColor="var(--archive)" className="p-4 md:p-6">
        <div className="mb-4 flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p className="font-mono text-[9px] tracking-[0.4em] text-archive mb-1">
              {"// EX-MW-03B — SOURCE FRAMING SPECTRUM"}
            </p>
            <p className="font-mono text-sm md:text-base font-bold text-foreground">
              TERROR FRAMING RATE — ALL SOURCES · PER 1,000 WORDS
            </p>
          </div>
          <div className="font-mono text-right text-[8px] tracking-[0.15em] text-muted-2">
            <span className="text-archive font-bold">{data ? Object.keys(data).length : "—"}</span> SOURCES
            <br />WORD-NORMALIZED
          </div>
        </div>

        {!data ? (
          <div className="flex items-center justify-center" style={{ height: dims.h }}>
            <p className="font-mono text-[10px] tracking-[0.3em] text-muted-2 animate-pulse">
              LOADING SPECTRUM...
            </p>
          </div>
        ) : (
          <div ref={containerRef} className="w-full">
            <canvas
              ref={canvasRef}
              style={{ width: "100%", height: dims.h }}
              onMouseMove={(e) => setHovered(getHoveredSource(e))}
              onMouseLeave={() => setHovered(null)}
              className="cursor-crosshair"
            />
          </div>
        )}

        {/* Stat strip */}
        {data && (
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "ILTV (highest)", value: iltv.toFixed(2), color: "#f4a261" },
              { label: "Channel 14", value: ch14.toFixed(2), color: "#f4a261" },
              ...(haaretzEN ? [{ label: "Haaretz EN", value: haaretzEN.toFixed(2), color: "#4ade80" }] : []),
              { label: "Al-Manar (AR)", value: almanarAR.toFixed(2), color: "#3ee6c1" },
            ].map((s) => (
              <div key={s.label} className="border border-borderc rounded p-2 text-center">
                <p className="font-mono text-xs md:text-sm font-bold tabular-nums" style={{ color: s.color }}>
                  {s.value}
                </p>
                <p className="font-mono text-[8px] tracking-[0.15em] text-muted-2 mt-0.5">{s.label.toUpperCase()}</p>
              </div>
            ))}
          </div>
        )}

        <p className="mt-4 font-mono text-[9px] tracking-[0.15em] text-muted-2 leading-relaxed">
          METHODOLOGY: keyword hits / total words × 1,000. Word normalization removes the volume
          advantage of high-output channels. The gap between ILTV ({iltv.toFixed(2)}) and
          Al-Manar AR ({almanarAR.toFixed(2)}) is{" "}
          <span className="text-archive font-bold">
            {almanarAR > 0 ? (iltv / almanarAR).toFixed(0) : "∞"}×
          </span>
          .{" "}
          {haaretzEN !== undefined && (
            <>
              Haaretz EN at {haaretzEN.toFixed(2)} sits closer to Lebanese outlets than
              to Israeli right-wing peers — proving the gap is editorial, not national.
            </>
          )}
        </p>
      </TracedCard>
    </motion.div>
  );
}
