"use client";

import { motion } from "framer-motion";
import { TracedCard } from "@/components/fx/TracedCard";
import { MediaNarrativeTimeline } from "@/components/viz/MediaNarrativeTimeline";
import { TerrorDensityGauge } from "@/components/viz/TerrorDensityGauge";
import { SilenceMap } from "@/components/viz/SilenceMap";
import { SourceSpectrumChart } from "@/components/viz/SourceSpectrumChart";
import { EventCoverageComparison } from "@/components/viz/EventCoverageComparison";
import { LanguageRhetoric } from "@/components/viz/LanguageRhetoric";
import { FramingGradientTimeline } from "@/components/viz/FramingGradientTimeline";
import { ContradictionRegistry } from "@/components/viz/ContradictionRegistry";
import { PageIntro } from "@/components/PageIntro";
import Link from "next/link";

const CLAIMS = [
  {
    claim: "Hezbollah initiated the war",
    verdict: "DISPUTED",
    verdictColor: "text-archive",
    detail:
      "The answer changes with the selected baseline: October 8 cross-border strikes, the October 7 regional war, or the longer occupation and strike history. The publisher corpus measures how initiation was framed; it does not by itself adjudicate the legal question.",
    sourceLabel: "Read the investigation’s synthesis",
    href: "/synthesis",
  },
  {
    claim: "IDF targets only militants",
    verdict: "Evidence of civilian destruction",
    verdictColor: "text-archive",
    detail:
      "Amnesty International documented extensive destruction of civilian structures in southern Lebanon, including demolitions after the ceasefire. Assessing who was targeted in an individual strike requires evidence about that strike.",
    sourceLabel: "Read the Amnesty investigation",
    href: "https://www.amnesty.org/en/latest/research/2025/08/israel-lebanon-extensive-destruction/",
  },
  {
    claim: "Ceasefire was observed",
    verdict: "REFUTED",
    verdictColor: "text-threat",
    detail:
      "Post-ceasefire positions, strikes and deadline extensions are documented across official and independent records. The exhibit tests each dated incident rather than treating the word 'ceasefire' as proof that fire stopped.",
    sourceLabel: "Compare coverage of documented incidents",
    href: "#event-coverage",
  },
];

export function MediaWarContent() {
  return (
    <div className="min-h-screen pt-24 pb-20">
      {/* Header */}
      <section className="max-w-5xl mx-auto px-4 md:px-6 pt-12 md:pt-20">
        <PageIntro
          marker="PART III // COMPETING MEDIA SYSTEMS"
          title="THE MEDIA BATTLEFIELD"
          accent="var(--threat)"
          description="See how news outlets in Arabic, Hebrew, and English covered the war in Lebanon. Compare what they published, the words they used, and the incidents they reported."
        />
      </section>

      <nav aria-label="On this page" className="mx-auto flex max-w-5xl flex-wrap justify-center gap-x-6 gap-y-2 px-4 text-sm">
        {[
          ["#publication-timeline", "Daily publishing"],
          ["#source-spectrum", "Compare language"],
          ["#event-coverage", "Event coverage"],
          ["#claims", "Claims under review"],
        ].map(([href, label]) => (
          <a key={href} href={href} className="inline-flex min-h-11 items-center text-foreground underline decoration-borderc underline-offset-4 hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            {label}
          </a>
        ))}
      </nav>

      {/* Narrative Timeline */}
      <section id="publication-timeline" className="max-w-7xl mx-auto px-4 md:px-6 mt-10 scroll-mt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="mb-3 text-lg font-semibold text-foreground">Daily publishing across three outlets</h2>
          <MediaNarrativeTimeline />
        </motion.div>
      </section>

      {/* Stats Row */}
      <section className="max-w-4xl mx-auto px-4 md:px-6 mt-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-3 gap-4"
        >
          {[
            { value: "1.51M", label: "NORMALIZED MESSAGES", color: "text-primary", traceColor: "lime" },
            { value: "20", label: "NEWS SOURCES · 3 LANGUAGES", color: "text-purple-400", traceColor: "purple" },
            { value: "16", label: "CHANNELS IN SOURCE SPECTRUM", color: "text-threat", traceColor: "var(--threat)" },
          ].map((stat) => (
            <TracedCard
              key={stat.label}
              traceColor={stat.traceColor}
              className="p-4 text-center"
            >
              <p className={`font-mono text-xl md:text-2xl font-bold ${stat.color} tabular-nums`}>
                {stat.value}
              </p>
              <p className="mt-1 font-mono text-[8px] tracking-[0.2em] text-muted-2">
                {stat.label}
              </p>
            </TracedCard>
          ))}
        </motion.div>
      </section>

      {/* Terror Density Gauge */}
      <section className="max-w-4xl mx-auto px-4 md:px-6 mt-10">
        <TerrorDensityGauge />
      </section>

      {/* Silence Map */}
      <section className="max-w-5xl mx-auto px-4 md:px-6 mt-6">
        <SilenceMap />
      </section>

      {/* Contradiction Registry */}
      <section className="max-w-5xl mx-auto px-4 md:px-6 mt-6">
        <ContradictionRegistry />
      </section>

      <section id="source-spectrum" className="max-w-5xl mx-auto px-4 md:px-6 mt-10 scroll-mt-24">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <SourceSpectrumChart />
        </motion.div>
      </section>

      <section id="event-coverage" className="max-w-5xl mx-auto px-4 md:px-6 mt-10 scroll-mt-24">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <EventCoverageComparison />
        </motion.div>
      </section>

      <section className="max-w-5xl mx-auto px-4 md:px-6 mt-10">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <p className="font-mono text-[10px] tracking-[0.4em] text-muted-2 mb-3">
            {"// EX-MW-06 — FRAMING DENSITY OVER TIME"}
          </p>
          <FramingGradientTimeline />
        </motion.div>
      </section>

      <LanguageRhetoric />

      {/* Claims under review */}
      <section id="claims" className="max-w-5xl mx-auto px-4 md:px-6 mt-14 scroll-mt-24">
        <h2 className="mb-6 font-sans text-xl font-bold text-foreground">Claims under review</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {CLAIMS.map((item, i) => {
            const verdictTone = item.verdictColor === "text-threat" ? "var(--threat)" : "var(--archive)";
            return (
              <article key={item.claim} className="flex min-w-0 flex-col border-y border-borderc py-5">
                <div className="flex items-start justify-between gap-4 border-b border-borderc pb-3">
                  <p className="font-mono text-[10px] text-muted">CLAIM REVIEW / {String(i + 1).padStart(2, "0")}</p>
                  <span aria-hidden="true" className="flex flex-col gap-1 pt-1">
                    <span className="h-1.5 w-10 bg-muted-2/50" />
                    <span className="h-1.5 w-6 bg-muted-2/50" />
                  </span>
                </div>
                <blockquote className="mt-5 font-sans text-base font-semibold leading-snug text-foreground">“{item.claim}”</blockquote>
                <span className="mt-4 w-fit border px-2 py-1 text-xs font-semibold" style={{ color: verdictTone, borderColor: verdictTone }}>{item.verdict}</span>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-muted">{item.detail}</p>
                <Link href={item.href} className="mt-5 border-t border-borderc pt-3 text-sm text-[var(--zio-mint)] underline underline-offset-4 hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{item.sourceLabel}</Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* Footer Note */}
      <section className="max-w-4xl mx-auto px-4 md:px-6 mt-16">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-center"
        >
          <div className="h-px w-24 mx-auto bg-borderc mb-6" />
          <p className="font-mono text-[9px] tracking-[0.3em] text-muted-2">
            DATA SOURCE
          </p>
          <p className="mt-2 text-xs text-muted leading-relaxed max-w-lg mx-auto">
            The 20 normalized channel exports contain 1,507,524 messages.
            Source Spectrum compares Lebanon-relevant messages from 16 channels per 1,000 words. The monthly framing
            series covers 13 channels from October 2022 through October 2026 and uses
            messages as its denominator. The daily publication timeline draws on a
            separate three-publisher event index.
          </p>
        </motion.div>
      </section>
    </div>
  );
}
