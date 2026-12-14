"use client";

import { useEffect, useState } from "react";

type SourceMonth = { total: number; framing_raw: Record<string, number> };
type Corpus = { telegram: Record<string, Record<string, SourceMonth>> };

type Group = { label: string; sources: [string, string][] };

const groups: Group[] = [
  {
    label: "Israeli outlets",
    sources: [
      ["channel_14_he", "Channel 14"],
      ["ynet_he", "Ynet"],
      ["iltv_en", "ILTV"],
      ["times_of_israel_en", "Times of Israel"],
    ],
  },
  {
    label: "Lebanese Arabic",
    sources: [
      ["almanar_ar", "Al-Manar"],
      ["al_mayadeen_ar", "Al Mayadeen"],
      ["al_jadeed_ar", "Al Jadeed"],
      ["lbci_ar", "LBCI"],
    ],
  },
  {
    label: "Lebanese English",
    sources: [
      ["almanar_en", "Al-Manar EN"],
      ["al_mayadeen_en", "Al Mayadeen EN"],
    ],
  },
  {
    label: "Regional / international English",
    sources: [
      ["al_jazeera_en", "Al Jazeera EN"],
      ["middle_east_eye_en", "Middle East Eye"],
      ["cnn_en", "CNN"],
    ],
  },
];
const colors: Record<string, string> = {
  terror_framing: "var(--threat)",
  resistance_framing: "var(--zio-mint)",
  ceasefire: "var(--archive)",
};
const names: Record<string, string> = {
  terror_framing: "Terror framing",
  resistance_framing: "Resistance framing",
  ceasefire: "Ceasefire",
  civilian_casualties: "Civilian casualties",
  human_shields: "Human shields",
  dehumanizing: "Dehumanizing",
  military_precision: "Military precision",
  self_defense: "Self defense",
  ceasefire_violation: "Ceasefire violation",
  weapons_procurement: "Weapons procurement",
};

export function LanguageRhetoric() {
  const [data, setData] = useState<Corpus | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/data/framing-timeseries.json", { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(setData)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);
  const months = data ? Object.keys(data.telegram).sort() : [];
  const panels = groups.map((group) => {
    let total = 0;
    const counts: Record<string, number> = {};
    for (const month of months) {
      for (const [sourceId] of group.sources) {
        const source = data?.telegram[month][sourceId];
        if (!source) continue;
        total += source.total;
        for (const [category, hits] of Object.entries(source.framing_raw)) {
          counts[category] = (counts[category] ?? 0) + hits;
        }
      }
    }
    const rows = Object.entries(counts)
      .map(([key, count]) => ({
        key,
        count,
        rate: total ? (count * 1000) / total : 0,
      }))
      .sort((a, b) => b.count - a.count);
    return { ...group, total, rows };
  });
  const max = Math.max(
    1,
    ...panels.flatMap((panel) => panel.rows.map((row) => row.rate)),
  );
  return (
    <section
      aria-labelledby="language-rhetoric-title"
      className="max-w-5xl mx-auto px-4 md:px-6 mt-10"
    >
      <h2
        id="language-rhetoric-title"
        className="mb-2 font-sans text-2xl font-bold text-foreground"
      >
        Language &amp; Rhetoric
      </h2>
      <p className="mb-6 text-sm text-muted">
        Framing categories by source group. Larger labels mark more dictionary
        matches per 1,000 messages. The monthly series covers 13 of the 20
        corpus sources.
      </p>
      {failed && (
        <p role="status" className="text-sm text-muted">
          Framing data unavailable.
        </p>
      )}
      {!data && !failed && (
        <p role="status" className="text-sm text-muted">
          Loading framing data…
        </p>
      )}
      {data && (
        <div className="grid grid-cols-1 divide-y divide-borderc border-y border-borderc md:grid-cols-2 md:divide-x md:divide-y-0">
          {panels.map(({ label, sources, total, rows }) => {
            return (
              <article
                key={label}
                className="min-w-0 py-5 md:px-5 first:md:pl-0 last:md:pr-0"
              >
                <h3 className="font-mono text-sm font-bold text-foreground">
                  {label}
                </h3>
                <p className="mt-1 text-xs text-muted">
                  {sources.map(([, name]) => name).join(" · ")}
                </p>
                <div
                  className="flex min-h-32 flex-wrap content-center items-baseline gap-x-4 gap-y-2 py-5"
                  aria-label={`${label} framing categories`}
                >
                  {rows.map((item) => (
                    <span
                      key={item.key}
                      title={`${names[item.key] ?? item.key}: ${item.rate.toFixed(2)} matches per 1,000 messages`}
                      style={{
                        fontSize: `${14 + 18 * Math.sqrt(item.rate / max)}px`,
                        color: colors[item.key] ?? "var(--foreground)",
                      }}
                      className="font-mono leading-tight"
                    >
                      {names[item.key] ?? item.key.replaceAll("_", " ")}{" "}
                      <small className="text-xs text-muted tabular-nums">
                        {item.rate.toFixed(1)}
                      </small>
                    </span>
                  ))}
                </div>
                <details>
                  <summary className="cursor-pointer font-mono text-xs text-muted hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                    Counts, rates &amp; method
                  </summary>
                  <p className="py-2 font-mono text-[10px] text-muted-2">
                    {months[0]}–{months[months.length - 1]} · {sources.length}{" "}
                    sources · {total.toLocaleString()} messages
                  </p>
                  <ul className="space-y-1 font-mono text-xs">
                    {rows.map((row) => (
                      <li key={row.key} className="flex justify-between gap-3">
                        <span>
                          {names[row.key] ?? row.key.replaceAll("_", " ")}
                        </span>
                        <span>
                          {row.count.toLocaleString()} · {row.rate.toFixed(2)} /
                          1,000
                        </span>
                      </li>
                    ))}
                  </ul>
                </details>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
