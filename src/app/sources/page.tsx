"use client";

import { PageShell } from "@/components/PageShell";
import { motion } from "framer-motion";
import { useState, type ReactNode } from "react";
import { AsciiEyeField } from "@/components/fx/AsciiEyeField";
import { PageIntro } from "@/components/PageIntro";
import { BrandedText } from "@/components/BrandedText";
import {
  DATASET_SNAPSHOT,
  DATASET_SNAPSHOT_VERIFIED_AT,
  RESEARCH_GATES,
  UPDATE_PIPELINE,
} from "@/lib/source-inventory";

interface SourceEntry { title: string; org: string; date: string; url: string; exhibits: string[] }
interface SourceCategory { category: string; entries: SourceEntry[] }

const sources: SourceCategory[] = [
  {
    category: "Media corpus and reference publishers",
    entries: [
      { title: "27,104 stored events · snapshot through 12 Jul 2026", org: "Al-Manar", date: "2023–2026", url: "https://english.almanar.com.lb/", exhibits: ["LIVE"] },
      { title: "13,287 stored events · snapshot through 13 Jul 2026", org: "Al Mayadeen English", date: "2023–2026", url: "https://english.almayadeen.net/", exhibits: ["LIVE"] },
      { title: "6,164 stored events · snapshot through 13 Jul 2026", org: "Channel 14", date: "2023–2026", url: "https://www.c14.co.il/", exhibits: ["LIVE"] },
      { title: "English-language channel included in monthly framing comparisons", org: "Times of Israel", date: "monthly series", url: "https://www.timesofisrael.com/", exhibits: ["PART III"] },
      { title: "English-language channel included in monthly framing comparisons", org: "Al Jazeera English", date: "monthly series", url: "https://www.aljazeera.com/", exhibits: ["PART III"] },
      { title: "Independent verification benchmark; ingestion pending", org: "BBC / BBC Verify", date: "planned", url: "https://www.bbc.com/news/bbcverify", exhibits: ["QUEUED"] },
    ],
  },
  {
    category: "International Organizations",
    entries: [
      { title: 'MDE 18/9552/2025 — "Nowhere to return: Israel’s extensive destruction of Southern Lebanon"', org: "Amnesty International", date: "Aug 2025", url: "https://www.amnesty.org/en/latest/research/2025/08/israel-lebanon-extensive-destruction/", exhibits: ["EX-32"] },
      { title: "Lebanon country page and conflict reporting", org: "Human Rights Watch", date: "2024-2025", url: "https://www.hrw.org/middle-east/n-africa/lebanon", exhibits: [] },
      { title: "Press releases and statements archive", org: "UNIFIL", date: "2024-2025", url: "https://unifil.unmissions.org/en/press-releases", exhibits: [] },
      { title: "Lebanon health reporting and situation updates", org: "WHO", date: "2024-2025", url: "https://www.emro.who.int/countries/lbn/index.html", exhibits: [] },
    ],
  },
  {
    category: "Independent Verification",
    entries: [
      { title: "35 geolocated FPV drone strikes — Hezbollah drone tactics", org: "BBC Verify", date: "May 2026", url: "https://www.bbc.com/news/articles/c1j2zwe9g5no", exhibits: ["EX-27b"] },
      { title: "Military censorship of news articles in 2024", org: "+972 Magazine", date: "2 May 2025", url: "https://www.972mag.com/israeli-military-censor-media-2024/", exhibits: ["EX-30b"] },
      { title: "Haaretz publication directory. Article-level citation not supplied.", org: "Haaretz", date: "2025", url: "https://www.haaretz.com", exhibits: ["EX-27b"] },
      { title: "Reporting on the army chief’s remarks about registered bereaved families", org: "The New Arab", date: "5 Feb 2025", url: "https://www.newarab.com/news/israeli-new-army-chief-admits-gaza-losses-higher-reported", exhibits: ["EX-27c"] },
    ],
  },
  {
    category: "Government/Military Sources",
    entries: [
      { title: "Official statements, casualty notices and press releases", org: "Israel Defense Forces", date: "2024-2026", url: "https://www.idf.il/en/", exhibits: [] },
      { title: "Lebanon emergency reports and casualty figures", org: "Lebanese Ministry of Public Health", date: "2024-2026", url: "https://www.moph.gov.lb/en", exhibits: [] },
      { title: "Official communiqués and deployment statements", org: "Lebanese Armed Forces", date: "2024-2026", url: "https://www.lebarmy.gov.lb/en", exhibits: [] },
      { title: "Military reporting and quoted commander statements", org: "Israeli Army Radio", date: "2024-2026", url: "https://glz.co.il/", exhibits: ["EX-31"] },
    ],
  },
  {
    category: "Data Archives",
    entries: [
      { title: "r/ForbiddenBromance activity (Sep 2019 – Jun 2026)", org: "Reddit Arctic Shift API", date: "2019-2026", url: "https://arctic-shift.photon-reddit.com", exhibits: ["Part I"] },
      { title: "Structured storage and query layer—not an original evidence publisher", org: "ZIOPSYOP Supabase", date: "live", url: "#database-snapshot", exhibits: ["DATA LAYER"] },
      { title: '"Misinformation in the Israel–Hamas war"', org: "Wikipedia", date: "2024", url: "https://en.wikipedia.org/wiki/Misinformation_in_the_Israel%E2%80%93Hamas_war", exhibits: ["EX-29b"] },
    ],
  },
  {
    category: "Media",
    entries: [
      { title: "Commander quotes and battlefield reporting", org: "Yedioth Ahronoth / Ynet", date: "2024-2026", url: "https://www.ynetnews.com/", exhibits: [] },
      { title: "Haaretz publication directory. No specific article is cited.", org: "Haaretz", date: "2024-2026", url: "https://www.haaretz.com/", exhibits: ["EX-27b"] },
      { title: "Israeli broadcast reporting", org: "Channel 12 / N12", date: "2024-2026", url: "https://www.n12.co.il/", exhibits: [] },
      { title: "International wire reporting and satellite analysis", org: "Reuters", date: "2024-2026", url: "https://www.reuters.com/world/middle-east/", exhibits: [] },
      { title: "Timeline and breaking-news corroboration", org: "Associated Press", date: "2023-2026", url: "https://apnews.com/hub/israel-hamas-war", exhibits: [] },
    ],
  },
  {
    category: "Humanitarian and Civilian Impact",
    entries: [
      { title: "Health-facility, health-worker and emergency reporting", org: "World Health Organization — Lebanon", date: "2024-2026", url: "https://www.emro.who.int/countries/lbn/index.html", exhibits: ["EX-20", "EX-22"] },
      { title: "Children, displacement and humanitarian situation reports", org: "UNICEF Lebanon", date: "2024-2026", url: "https://www.unicef.org/lebanon/", exhibits: [] },
      { title: "Peacekeeper incidents, Blue Line reporting and official statements", org: "UNIFIL", date: "2024-2026", url: "https://unifil.unmissions.org/en/press-releases", exhibits: [] },
      { title: "Journalist casualty documentation", org: "Committee to Protect Journalists", date: "2024-2026", url: "https://cpj.org/mideast/lebanon/", exhibits: [] },
    ],
  },
  {
    category: "Publisher and Organization Directories",
    entries: [
      { title: "Lebanon country page", org: "OCHA", date: "", url: "https://www.unocha.org/lebanon", exhibits: [] },
      { title: "Lebanon country page", org: "Amnesty International", date: "", url: "https://www.amnesty.org/en/location/middle-east-and-north-africa/lebanon/", exhibits: [] },
      { title: "Publication archive", org: "Electronic Intifada", date: "", url: "https://electronicintifada.net/", exhibits: [] },
      { title: "Publication archive", org: "Middle East Eye", date: "", url: "https://www.middleeasteye.net/", exhibits: [] },
      { title: "Human rights documentation", org: "B'Tselem", date: "", url: "https://www.btselem.org/", exhibits: [] },
      { title: "YouTube channel", org: "Jon Elmer", date: "", url: "https://www.youtube.com/@jonelmer", exhibits: [] },
    ],
  },
  {
    category: "Legal Frameworks",
    entries: [
      { title: "Treaty index for the Geneva Conventions and Additional Protocols", org: "ICRC", date: "1949/1977", url: "https://ihl-databases.icrc.org/en/ihl-treaties/treaties-and-states-parties", exhibits: [] },
      { title: "Rome Statute of the ICC", org: "International Criminal Court", date: "1998", url: "https://www.icc-cpi.int/sites/default/files/2024-05/Rome-Statute-eng.pdf", exhibits: [] },
      { title: "Customary International Humanitarian Law (ICRC study)", org: "ICRC", date: "2005", url: "https://ihl-databases.icrc.org/customary-ihl", exhibits: [] },
    ],
  },
];

function SourceLink({ url, children, block = false }: { url: string; children: ReactNode; block?: boolean }) {
  const internal = url.startsWith("#");
  return (
    <a href={url} target={internal ? undefined : "_blank"} rel={internal ? undefined : "noopener noreferrer"} className={`${block ? "block" : "underline underline-offset-4"} text-primary hover:text-foreground transition-colors`}>
      {children}
    </a>
  );
}

const referenceUrls: Record<string, string> = {
  "Al-Manar": "https://english.almanar.com.lb/",
  "Al Mayadeen": "https://english.almayadeen.net/",
  "Channel 14": "https://www.c14.co.il/",
  "Times of Israel": "https://www.timesofisrael.com/",
  "Al Jazeera English": "https://www.aljazeera.com/",
  "BBC/BBC Verify": "https://www.bbc.com/news/bbcverify",
  BBC: "https://www.bbc.com/news",
  "Arctic Shift": "https://arctic-shift.photon-reddit.com",
};

const referencePattern = new RegExp(`(${Object.keys(referenceUrls).join("|")})`, "g");

function LinkedReferences({ text }: { text: string }) {
  return text.split(referencePattern).map((part, i) =>
    referenceUrls[part] ? <SourceLink key={i} url={referenceUrls[part]}>{part}</SourceLink> : part
  );
}

const container = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };

export default function SourcesPage() {
  const [filter, setFilter] = useState("");

  const filtered = sources
    .map((cat) => ({
      ...cat,
      entries: cat.entries.filter((e) => {
        const q = filter.toLowerCase();
        return (
          e.title.toLowerCase().includes(q) ||
          e.org.toLowerCase().includes(q) ||
          e.date.toLowerCase().includes(q) ||
          e.exhibits.some((ex) => ex.toLowerCase().includes(q))
        );
      }),
    }))
    .filter((cat) => cat.entries.length > 0);

  return (
    <PageShell backdrop="none">
      <AsciiEyeField seed={17} />
      <section className="relative z-10 max-w-5xl mx-auto px-6 pt-32 pb-24">
        <PageIntro
          marker="BIBLIOGRAPHY // PROVENANCE LEDGER"
          title="SOURCE LEDGER"
          systemLine="ORIGIN · STORAGE · STATUS · EXHIBIT"
          accent="var(--viz-blue)"
          align="left"
          description="Original publishers, institutional records, archive interfaces and the structured layer that joins them. Supabase stores observations; it is never presented as their origin."
        />

        <div className="mb-10 grid gap-px border border-white/[0.08] bg-white/[0.08] sm:grid-cols-3">
          {[
            ["1,507,524", "NORMALIZED MESSAGES", "20-source Part III Telegram corpus"],
            ["20", "MULTILINGUAL SOURCES", "Arabic, Hebrew and English channels"],
            ["23", "PUBLIC TABLES", "Verified 15 Dec 2026, including four Part III aggregate tables"],
          ].map(([value, label, note]) => (
            <div key={label} className="bg-background/90 p-4">
              <p className="font-mono text-2xl text-cyan-200">{value}</p>
              <p aria-label={label} className="mt-1 font-mono text-[8px] tracking-[0.18em] text-foreground">
                <BrandedText text={label} />
              </p>
              <p className="mt-2 text-[10px] leading-relaxed text-gray-500">{note}</p>
            </div>
          ))}
        </div>

        <div className="mb-12 border-l-2 border-amber-300/50 bg-amber-300/[0.035] px-4 py-3">
          <p className="font-mono text-[9px] tracking-[0.16em] text-amber-200">PROVENANCE STATUS // CURRENT VS INTENDED</p>
          <p className="mt-2 text-[11px] leading-relaxed text-gray-400">
            <LinkedReferences text="The daily event index has 46,555 rows from Al-Manar, Al Mayadeen and Channel 14. The monthly framing series includes Times of Israel and Al Jazeera English. BBC reporting provides external verification." />
          </p>
        </div>

        <section aria-labelledby="database-snapshot" className="mb-14">
          <div className="mb-5 flex flex-col gap-2 border-b border-white/10 pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[8px] tracking-[0.22em] text-gray-500">DATABASE SNAPSHOT // NOT A DASHBOARD SCREENSHOT</p>
              <h2 id="database-snapshot" aria-label="What is actually stored" className="mt-2 font-mono text-lg font-semibold uppercase tracking-[0.08em] text-cyan-200">
                <BrandedText text="WHAT IS ACTUALLY STORED" />
              </h2>
            </div>
            <p className="font-mono text-[8px] tracking-[0.14em] text-gray-500">READ-ONLY CHECK · {DATASET_SNAPSHOT_VERIFIED_AT}</p>
          </div>
          <p className="mb-5 max-w-3xl text-xs leading-relaxed text-gray-400">
            This is a published inventory of the connected Supabase project: table name, row count,
            observation grain, coverage and provenance contract. It shows the storage layer without
            pretending that a database UI screenshot is evidence. Counts are a dated snapshot and can
            change after a validated ingest.
          </p>
          <div className="overflow-x-auto border border-white/[0.08] bg-black/25">
            <table className="w-full min-w-[920px] border-collapse text-left font-mono text-[9px]">
              <thead className="bg-white/[0.035] text-gray-500">
                <tr>
                  {['TABLE', 'ROWS', 'LAYER', 'OBSERVATION GRAIN', 'COVERAGE', 'PROVENANCE'].map((label) => (
                    <th key={label} className="border-b border-white/[0.08] px-3 py-2 font-medium tracking-[0.14em]">{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DATASET_SNAPSHOT.map((dataset) => (
                  <tr key={dataset.table} className="border-b border-white/[0.045] last:border-0 hover:bg-cyan-300/[0.025]">
                    <td className="px-3 py-2.5 text-cyan-200">public.{dataset.table}</td>
                    <td className="px-3 py-2.5 tabular-nums text-white">{dataset.rows.toLocaleString('en-US')}</td>
                    <td className="px-3 py-2.5 text-amber-200/80">{dataset.layer}</td>
                    <td className="px-3 py-2.5 text-gray-400">{dataset.grain}</td>
                    <td className="px-3 py-2.5 text-gray-400">{dataset.coverage}</td>
                    <td className="px-3 py-2.5 text-gray-500"><LinkedReferences text={dataset.provenance} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="update-contract" className="mb-14">
          <p className="font-mono text-[8px] tracking-[0.22em] text-gray-500">MAINTENANCE CONTRACT // REPEATABLE INGEST</p>
          <h2 id="update-contract" aria-label="How the record gets updated" className="mt-2 font-mono text-lg font-semibold uppercase tracking-[0.08em] text-emerald-200">
            <BrandedText text="HOW THE RECORD GETS UPDATED" />
          </h2>
          <div className="mt-5 grid gap-px border border-white/[0.08] bg-white/[0.08] md:grid-cols-5">
            {UPDATE_PIPELINE.map(([code, title, detail]) => (
              <article key={code} className="bg-background/95 p-4">
                <p className="font-mono text-[9px] tracking-[0.16em] text-emerald-300">/{code}</p>
                <h3 aria-label={title} className="mt-3 font-mono text-[10px] font-semibold tracking-[0.14em] text-white">
                  <BrandedText text={title} />
                </h3>
                <p className="mt-3 text-[10px] leading-relaxed text-gray-500">{detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="research-gates" className="mb-14">
          <p className="font-mono text-[8px] tracking-[0.22em] text-gray-500">NEXT RESEARCH // STATUS BEFORE STORY</p>
          <h2 id="research-gates" aria-label="What is not evidence yet" className="mt-2 font-mono text-lg font-semibold uppercase tracking-[0.08em] text-rose-200">
            <BrandedText text="WHAT IS NOT EVIDENCE YET" />
          </h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {RESEARCH_GATES.map((gate) => (
              <article key={gate.title} className="border border-white/[0.08] bg-white/[0.018] p-5">
                <p className="font-mono text-[8px] tracking-[0.2em] text-rose-300">{gate.status}</p>
                <h3 className="mt-2 text-sm font-semibold text-white">{gate.title}</h3>
                <p className="mt-3 text-[11px] leading-relaxed text-gray-400"><LinkedReferences text={gate.detail} /></p>
              </article>
            ))}
          </div>
        </section>

        <div className="mb-12">
          <input
            type="text"
            placeholder="Filter sources by title, org, date, or exhibit..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full max-w-md bg-white/5 border border-white/10 rounded px-4 py-2 text-sm text-gray-200 placeholder:text-gray-500 focus:outline-none focus:border-cyan-400/50 font-mono transition-colors"
          />
        </div>

        <motion.div variants={container} initial="hidden" animate="visible" className="space-y-14">
          {filtered.map((cat) => (
            <motion.div key={cat.category} variants={item}>
              <h2 aria-label={cat.category} className="text-[10px] tracking-[0.3em] uppercase text-cyan-400 font-mono mb-4 border-b border-white/10 pb-2">
                <BrandedText text={cat.category} />
              </h2>
              <div className="grid gap-3">
                {cat.entries.map((entry, i) => (
                  <motion.div
                    key={`${cat.category}-${i}`}
                    variants={item}
                    className="group bg-white/[0.02] border border-white/5 rounded-lg px-5 py-4 hover:bg-white/[0.05] hover:border-cyan-400/20 transition-all duration-200"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <SourceLink url={entry.url} block>
                          <p className="text-gray-300 text-sm leading-relaxed underline underline-offset-4">{entry.title}</p>
                          <div className="flex items-center gap-3 mt-1.5">
                            <span className="text-[10px] tracking-[0.3em] uppercase text-gray-500 font-mono underline underline-offset-4">{entry.org}</span>
                            <span className="text-[10px] text-gray-600 font-mono">{entry.date}</span>
                          </div>
                        </SourceLink>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {entry.exhibits.map((ex) => (
                          <span
                            key={ex}
                            className="text-[10px] tracking-[0.2em] uppercase font-mono bg-rose-400/10 text-rose-400 border border-rose-400/20 rounded px-2 py-0.5"
                          >
                            {ex}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {filtered.length === 0 && (
          <p className="text-gray-500 text-sm font-mono mt-8">No sources match your filter.</p>
        )}
      </section>
    </PageShell>
  );
}
