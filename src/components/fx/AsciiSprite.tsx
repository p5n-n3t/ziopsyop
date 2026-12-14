"use client";

import { useEffect, useRef } from "react";
import type { SpriteGrid } from "./sprite-grids";

export type Direction = "left" | "right" | "bank-left" | "bank-right" | "hover" | "static";
type Props = {
  sprite: SpriteGrid;
  direction: Direction;
  palette: readonly string[];
  contrails?: boolean;
  /** Relative flight speed: a faster aircraft leaves a longer wake. */
  speed?: number;
  style?: "blocks" | "dithered" | "braille" | "mixed";
};
const ramps = { blocks: "░▒▓█", dithered: ".:+#", braille: "⠂⠒⠶⣿" };
const trailGlyphs = ["·", "∙", "·", ".", " "];

export function AsciiSprite({ sprite, direction, palette, contrails = false, speed, style = "mixed" }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const columns = Math.max(1, ...sprite.map(row => row.length));
  const banking = direction === "bank-left" || direction === "bank-right";
  const defaultSpeed = direction === "static" ? 0 : direction === "hover" ? 1 / 6 : banking ? .8 : 1;
  const flightSpeed = typeof speed === "number" && Number.isFinite(speed)
    ? Math.max(0, Math.min(2, speed)) : defaultSpeed;
  const trail = contrails && flightSpeed > 0 ? Math.round(6 + flightSpeed * 16) : 0;
  const width = (columns + trail) * 10;
  const height = sprite.length * 17;
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const css = getComputedStyle(canvas);
    const colors = (palette.length ? palette : ["var(--primary)"]).map(color =>
      color.startsWith("var(") ? css.getPropertyValue(color.slice(4, -1)).trim() || "#3ee6c1" : color);
    const left = direction === "left" || direction === "bank-left";
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let timer = 0;
    function draw() {
      if (!ctx) return;
      const t = motion.matches ? 0 : performance.now() / 1000;
      ctx.clearRect(0, 0, width, height);
      ctx.font = "16px monospace";
      ctx.textBaseline = "top";
      const phase = t / 8 % colors.length;
      const current = Math.floor(phase);
      const next = (current + 1) % colors.length;
      ctx.fillStyle = colors.length === 1 ? colors[0]
        : `color-mix(in srgb, ${colors[current]}, ${colors[next]} ${(phase - current) * 100}%)`;
      sprite.forEach((row, y) => row.forEach(({char, opacity}, x) => {
        if (!opacity) return;
        ctx.globalAlpha = opacity;
        const glyph = char === "╋" ? (Math.floor(t * 4) % 2 ? "╳" : "╋")
          : style === "mixed" ? char : ramps[style][Math.min(3, Math.floor(opacity * 4))];
        const column = direction === "bank-left" ? columns - x - 1 : x;
        ctx.fillText(glyph, (column + (left ? 0 : trail)) * 10, y * 17);
      }));
      // Parallel exhaust ribbons share a curve, with a little separation as
      // they dissipate. Banking bends the oldest part of the wake most.
      const streams = banking ? [-1, 0, 1] : [-.65, .65];
      const exhaustY = height * (banking ? .62 : .5) - 8;
      streams.forEach((stream, streamIndex) => {
        for (let i = 0; i < trail; i++) {
          const age = i / Math.max(1, trail - 1);
          const bend = banking ? (left ? -1 : 1) * age * age * 34 : 0;
          const ripple = Math.sin(t * .8 - age * 5) * age * 3;
          const spread = stream * (banking ? 11 : 14) * (1 + age * .3);
          const cycle = Math.floor(t * (3 + flightSpeed * 2)) + i + streamIndex * 2;
          ctx.globalAlpha = .95 * Math.pow(1 - age, 1.6);
          ctx.fillText(trailGlyphs[cycle % trailGlyphs.length],
            (left ? columns + i : trail - 1 - i) * 10,
            exhaustY + spread + bend + ripple);
        }
      });
      ctx.globalAlpha = 1;
    }
    function sync() {
      window.clearInterval(timer);
      if (!visible || document.hidden) return;
      draw();
      if (!motion.matches && (direction !== "static" || colors.length > 1)) timer = window.setInterval(draw, 200);
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(canvas);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [sprite, palette, direction, style, width, height, trail, columns, banking, flightSpeed]);
  return <canvas aria-hidden="true" ref={ref} width={width} height={height} className="block h-auto w-full" />;
}
