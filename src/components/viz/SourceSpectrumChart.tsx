"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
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
  "al_jazeera_ar",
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
  haaretz_en: "Haaretz (EN)",
  cnn_en: "CNN",
  middle_east_eye_en: "Middle East Eye",
  al_jazeera_en: "Al Jazeera EN",
  al_jazeera_ar: "Al Jazeera (AR)",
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
    total_msgs_included: number;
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
  const [loadFailed, setLoadFailed] = useState(false);
  const [dims, setDims] = useState({ w: 700, h: 480 });
  const hasData = data !== null;
  const reduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState<string | null>(null);
  const hoveredRef = useRef<string | null>(null);
  const animDoneRef = useRef(false);
  const drawRef = useRef<((t: number) => void) | null>(null);
  const progressRef = useRef(0);
  const rafRef = useRef<number>(0);

  // Fetch data
  useEffect(() => {
    fetch("/api/v3/framing-spectrum")
      .then((response) => {
        if (!response.ok) throw new Error("Spectrum request failed");
        return response.json();
      })
      .then((d: FramingData) => setData(d))
      .catch(() => setLoadFailed(true));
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
  }, [hasData]);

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
        ctx!.fillText(label, LABEL_W - 10, rowY, LABEL_W - 14);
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

    animDoneRef.current = !!reduceMotion;
    drawRef.current = draw;
    if (reduceMotion) {
      progressRef.current = 1;
      draw(1);
    } else {
      rafRef.current = requestAnimationFrame(animate);
    }
    return () => {
      cancelAnimationFrame(rafRef.current);
      drawRef.current = null;
    };
  }, [data, dims, reduceMotion]);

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
  const featuredSources = ["iltv_en", "channel_14_he", "haaretz_en", "almanar_ar"];
  const includedMessages = data && Object.values(data).reduce((sum, row) => sum + row.total_msgs_included, 0);

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      <TracedCard traceColor="var(--archive)" className="p-4 md:p-6">
        <div className="mb-4 flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="mb-1 text-lg font-semibold text-foreground">
              Source Spectrum
            </h2>
            <p className="text-sm text-muted">
              Terror-framing matches per 1,000 words in Lebanon coverage
            </p>
          </div>
          {data && <p className="text-sm text-muted">{Object.keys(data).length} sources</p>}
        </div>

        {!data ? (
          <div className="flex items-center justify-center" style={{ height: dims.h }}>
            <p role="status" className="text-sm text-muted">
              {loadFailed ? "Source Spectrum could not load. Refresh to try again." : "Loading Source Spectrum…"}
            </p>
          </div>
        ) : (
          <div ref={containerRef} className="w-full">
            <ul aria-label="Source groups" className="flex flex-wrap gap-x-4 gap-y-2 font-mono text-[10px] text-muted">
              {[
                ["channel_14_he", "Israeli right-wing"],
                ["haaretz_en", "Israeli centrist"],
                ["al_jazeera_ar", "Western / regional"],
                ["almanar_ar", "Lebanese"],
              ].map(([sourceId, label]) => (
                <li key={sourceId} className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: sourceColor(sourceId) }} />
                  {label}
                </li>
              ))}
            </ul>
            <canvas
              aria-hidden="true"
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
            {featuredSources.filter((id) => data[id]).map((id) => (
              <div key={id} className="border border-borderc rounded p-2 text-center">
                <p className="font-mono text-xs md:text-sm font-bold tabular-nums" style={{ color: sourceColor(id) }}>
                  {data[id].terror_framing.toFixed(2)}
                </p>
                <p className="mt-0.5 text-xs text-muted">{SOURCE_LABELS[id]}</p>
              </div>
            ))}
          </div>
        )}

        {includedMessages ? (
          <p className="mt-4 text-sm leading-relaxed text-muted">
            {includedMessages.toLocaleString("en-US")} messages classified as relevant to Lebanon.
            Rates divide dictionary matches by the word count of those messages for each channel,
            then multiply by 1,000.
          </p>
        ) : null}
        {data && (
          <details className="mt-4 border-t border-borderc">
            <summary className="cursor-pointer py-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
              Read the chart as a table
            </summary>
            <table className="w-full text-left text-sm text-muted">
              <thead>
                <tr className="border-b border-borderc">
                  <th className="py-2" scope="col">Channel</th>
                  <th className="py-2 text-right" scope="col">Matches per 1,000 words</th>
                </tr>
              </thead>
              <tbody>
                {SOURCE_ORDER.filter((id) => data[id]).map((id) => (
                  <tr key={id} className="border-b border-borderc">
                    <th scope="row" className="py-2 font-normal">{SOURCE_LABELS[id]}</th>
                    <td className="py-2 text-right font-mono tabular-nums">{data[id].terror_framing.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        )}
      </TracedCard>
    </motion.div>
  );
}
