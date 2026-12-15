'use client'

import { layoutBlockText, type BlockCell } from '@/lib/boot/blockfont'
import { mulberry32 } from '@/lib/boot/wordmark'
import { resolveCanvasMonoFont } from '@/lib/boot/canvas-font'
import { useEffect, useMemo, useRef } from 'react'

/** Live block lettering: a centre-out detonation followed by a mint scan pulse. */
const CHURN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+*#%@=&$?/\\|<>'
type RGB = [number, number, number]

function themeColor(value: string, fallback: RGB): RGB {
  const hex = value.trim().match(/^#([0-9a-f]{6})$/i)
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)) as RGB
  const rgb = value.match(/^rgba?\(\s*(\d+)[, ]+\s*(\d+)[, ]+\s*(\d+)/)
  return rgb ? [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] : fallback
}

function mixColor(a: RGB, b: RGB, t: number): RGB {
  return a.map((v, i) => Math.round(v + (b[i] - v) * t)) as RGB
}

interface CellState extends BlockCell {
  ch: string
  nextFlip: number
  seed: number
  appearAt: number
  isEmph: boolean
}

export function AsciiWordmark({
  words,
  emphasisWord = -1,
  getT,
  startAt,
  className,
  maxCell = 22,
}: {
  words: string[]
  emphasisWord?: number
  getT: () => number
  /** absolute boot-clock time at which the wordmark starts materialising */
  startAt: number
  className?: string
  maxCell?: number
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const layout = useMemo(() => layoutBlockText(words, 1, 4), [words])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const monoFont = resolveCanvasMonoFont()
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const styles = getComputedStyle(canvas)
    const mint = themeColor(styles.getPropertyValue('--zio-mint'), [62, 230, 193])
    const primary = themeColor(styles.getPropertyValue('--primary'), [182, 255, 124])
    const threat = themeColor(styles.getPropertyValue('--threat'), [255, 77, 94])

    const rng = mulberry32(90210)
    const cells: CellState[] = layout.cells.map((c) => ({
      ...c,
      ch: CHURN[Math.floor(rng() * CHURN.length)],
      nextFlip: rng() * 0.05,
      seed: rng(),
      // materialise centre-out per column, with a little jitter
      appearAt: Math.abs(c.u - 0.5) * 0.34 + rng() * 0.055,
      isEmph: c.word === emphasisWord,
    }))

    let raf = 0
    let running = true
    let cell = 10
    let row = 15
    let fontPx = 22
    let w = 0
    let h = 0
    let originX = 0
    let originY = 0

    const measure = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = rect.width
      h = rect.height
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // Keep the full word in its caller's box. Glyph size and grid pitch are
      // independent: narrow screens compress glyph width, never drop the word.
      cell = Math.min(Math.max(maxCell, 22), (w * 0.94) / layout.cols)
      const fittedRow = Math.min(cell * 1.5, h / (layout.rows + 1))
      row = window.innerWidth < 640 ? Math.max(18, fittedRow) : fittedRow
      fontPx = Math.max(window.innerWidth < 640 ? 18 : 22, cell * 1.08)
      originX = (w - layout.cols * cell) / 2
      originY = (h - layout.rows * row) / 2
    }

    let prev = performance.now()
    const tick = (now: number) => {
      if (!running) return
      raf = requestAnimationFrame(tick)
      const dt = Math.min((now - prev) / 1000, 0.05)
      prev = now

      const local = getT() - startAt
      ctx.clearRect(0, 0, w, h)
      if (w <= 0 || h <= 0 || local < 0) return

      const reducedMotion = motion.matches
      ctx.font = `700 ${fontPx}px ${monoFont}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      for (const c of cells) {
        const age = local - c.appearAt
        if (age < 0) continue

        // The entire alphabet stays in circulation after the entrance.
        c.nextFlip -= dt
        if (!reducedMotion && c.nextFlip <= 0) {
          c.ch = CHURN[Math.floor(rng() * CHURN.length)]
          c.nextFlip = age < 0.45 ? 0.018 + rng() * 0.028 : 0.045 + rng() * 0.075
        }

        const targetX = originX + (c.gx + 0.5) * cell
        const targetY = originY + (c.gy + 0.5) * row
        const settle = reducedMotion ? 1 : Math.min(1, age / 0.46)
        // Back easing sends the centre burst just past its resting grid.
        const q = settle - 1
        const ease = 1 + 2.7 * q * q * q + 1.7 * q * q
        const burst = Math.sin(settle * Math.PI) * (1 - settle)
        const x = w / 2 + (targetX - w / 2) * ease
        const y = h / 2 + (targetY - h / 2) * ease + Math.sin(c.seed * 24) * row * burst

        // Brief threat peaks interrupt a predominantly mint signal. Both
        // theme endpoints participate, without a rainbow palette.
        const pulse = reducedMotion ? 0 : Math.pow(Math.max(0, Math.sin(local * 2.4 - c.u * 2.2)), 10)
        const base = mixColor(mint, primary, 0.12 + pulse * 0.16)
        const [r, g, b] = mixColor(base, threat, pulse * (c.isEmph ? 0.72 : 0.5))
        const scan = reducedMotion ? -2 : ((local * 0.62) % 1.5) - 0.25
        const band = Math.exp(-Math.pow((c.u - scan) * 12, 2))
        const rowScan = reducedMotion ? 0 : Math.pow(Math.max(0, Math.cos(c.gy * 0.8 - local * 5)), 12)
        const alpha = (0.68 + band * 0.26 + rowScan * 0.06) * Math.min(1, settle * 4)
        const glyphWidth = cell * 0.92

        if (settle < 1 && !reducedMotion) {
          ctx.globalAlpha = (1 - settle) * 0.35
          ctx.strokeStyle = `rgb(${r},${g},${b})`
          ctx.lineWidth = 0.7
          ctx.beginPath()
          ctx.moveTo(w / 2 + (x - w / 2) * 0.72, h / 2 + (y - h / 2) * 0.72)
          ctx.lineTo(x, y)
          ctx.stroke()
        }

        ctx.globalAlpha = alpha
        ctx.shadowColor = `rgba(${r},${g},${b},0.7)`
        ctx.shadowBlur = (c.isEmph ? 7 : 4) + band * 12
        ctx.fillStyle = `rgb(${r},${g},${b})`
        ctx.fillText(c.ch, x, y, glyphWidth)
        if (band > 0.12) {
          ctx.globalAlpha = band * 0.5
          ctx.fillStyle = 'rgb(224,255,245)'
          ctx.fillText(c.ch, x, y, glyphWidth)
        }
        ctx.shadowBlur = 0
      }
      ctx.globalAlpha = 1
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(canvas)
    window.addEventListener('resize', measure)
    raf = requestAnimationFrame(tick)
    return () => {
      running = false
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [layout, emphasisWord, getT, startAt, maxCell])

  return <canvas ref={canvasRef} aria-hidden="true" className={`block h-full w-full min-w-[85vw] sm:min-w-0 ${className ?? ''}`} />
}
