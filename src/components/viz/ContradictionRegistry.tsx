"use client";

import { motion } from "framer-motion";
import { TracedCard } from "@/components/fx/TracedCard";

interface ContradictionPair {
  id: string;
  date: string;
  context: string;
  almanar: string;
  ch14: string;
  verdict: string;
  verdictColor: string;
  analysis: string;
}

const PAIRS: ContradictionPair[] = [
  {
    id: "C-001",
    date: "AUG 14, 2024",
    context: "IDF airstrike on Marjayoun, South Lebanon",
    almanar:
      "2 martyrs, 4 injuries in a Zionist air raid on Marjayoun town in South Lebanon — Health Ministry",
    ch14:
      "✅ A short while ago, the IAF struck a Hezbollah military structure in the area of Ayta ash Shab. So far, Israel has eliminated over 666 Hezbollah terrorists, and Hezbollah has killed 12",
    verdict: "Different incidents",
    verdictColor: "#ff4d5e",
    analysis:
      "Al-Manar cites a casualty report in Marjayoun. The Channel 14 post describes a strike in Ayta ash Shab and gives cumulative totals. The excerpts cover different locations.",
  },
  {
    id: "C-002",
    date: "SEP 23, 2024",
    context: "Mass Israeli strikes across Lebanon",
    almanar:
      "Lebanese Health Ministry: 492 martyrs and 1,645 injuries — including 274 martyrs confirmed, 21 children, 39 women",
    ch14:
      "✅ Hundreds of Hezbullah terrorists killed and nearly a thousand injured in Israeli strikes in Lebanon today. Will Nasrullah leave his tunnel and help his fighters?",
    verdict: "Different casualty categories",
    verdictColor: "#ff4d5e",
    analysis:
      "Al-Manar relays a ministry toll that includes children and women. Channel 14 describes the people killed as Hezbollah members. These excerpts do not establish how many people in the ministry total were civilians.",
  },
  {
    id: "C-003",
    date: "OCT 01, 2024",
    context: "Jaffa attack and the Iranian aerial alert",
    almanar: "Eight Zionists Dead in Jaffa Shooting, Many More Wounded",
    ch14:
      '✅ ALL IS WELL! IDF Spokesman: "We do not now see other aerial threats from Iran...So we issued instructions to the Israeli populace to leave safety areas."',
    verdict: "Different stories",
    verdictColor: "#f59e0b",
    analysis:
      "The Al-Manar excerpt reports an attack in Jaffa. The Channel 14 excerpt relays an update on an Iranian aerial threat. A single excerpt cannot establish what else Channel 14 reported that day.",
  },
];

function QuoteBlock({
  label,
  text,
  color,
  traceColor,
}: {
  label: string;
  text: string;
  color: string;
  traceColor: string;
}) {
  return (
    <div
      className="rounded border p-3 md:p-4 flex flex-col gap-2 h-full"
      style={{ borderColor: `${traceColor}44`, background: `${traceColor}08` }}
    >
      <p
        className="font-mono text-[8px] tracking-[0.35em] font-bold"
        style={{ color }}
      >
        {label}
      </p>
      <p className="text-xs md:text-sm text-foreground leading-relaxed font-mono flex-1">
        &ldquo;{text}&rdquo;
      </p>
    </div>
  );
}

export function ContradictionRegistry() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      <TracedCard traceColor="var(--threat)" className="p-4 md:p-6">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-foreground">What two outlets posted on the same day</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Three pairs of excerpts from Al-Manar and Channel 14. Read each pair to see which incident or casualty count each outlet reported.
          </p>
        </div>

        {/* Pairs */}
        <div className="flex flex-col gap-6">
          {PAIRS.map((pair, i) => (
            <motion.div
              key={pair.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
            >
              {/* Pair header row */}
              <div className="flex items-start justify-between gap-3 mb-3 flex-wrap">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-mono text-[8px] tracking-[0.25em] text-muted-2 border border-borderc px-1.5 py-0.5 rounded">
                    {pair.id}
                  </span>
                  <span className="font-mono text-[9px] tracking-[0.2em] text-muted">
                    {pair.date}
                  </span>
                  <span className="text-xs text-muted-2">{pair.context}</span>
                </div>
                <span
                  className="rounded border px-2 py-0.5 text-xs font-semibold"
                  style={{
                    color: pair.verdictColor,
                    borderColor: `${pair.verdictColor}55`,
                    background: `${pair.verdictColor}12`,
                  }}
                >
                  {pair.verdict}
                </span>
              </div>

              {/* Side-by-side quotes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <QuoteBlock
                  label="Al-Manar"
                  text={pair.almanar}
                  color="#b6ff7c"
                  traceColor="#b6ff7c"
                />
                <QuoteBlock
                  label="Channel 14"
                  text={pair.ch14}
                  color="#ff4d5e"
                  traceColor="#ff4d5e"
                />
              </div>

              {/* Analysis */}
              <p className="mt-3 text-xs text-muted leading-relaxed border-l-2 border-borderc pl-3">
                {pair.analysis}
              </p>

              {/* Divider between pairs */}
              {i < PAIRS.length - 1 && (
                <div className="mt-6 h-px w-full bg-borderc" />
              )}
            </motion.div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-borderc">
          <p className="text-xs leading-relaxed text-muted">
            Sources are the ManarTV-EN and Channel 14 English Edition Telegram exports. Dates use UTC.
          </p>
        </div>
      </TracedCard>
    </motion.div>
  );
}
