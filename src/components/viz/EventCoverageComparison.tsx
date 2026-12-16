"use client";

import { useEffect, useState } from "react";
import { TracedCard } from "@/components/fx/TracedCard";

interface EventEntry {
  event_id: string;
  date_center: string;
  window_days: number;
  source_groups: Record<string, { total_messages: number; keyword_hits: number }>;
}

const windows: Record<string, string> = {
  jan26_2025_civilians: "Return to southern Lebanon",
  ceasefire_announcement: "Ceasefire takes effect",
  pager_attacks: "Pager attacks",
  nasrallah_assassination: "Killing of Hassan Nasrallah",
};

const groups = [
  { key: "Lebanese (AR)", label: "Lebanese Arabic", color: "bg-primary" },
  { key: "Israeli (HE)", label: "Israeli Hebrew", color: "bg-archive" },
];

const dispatches = [
  {
    outlet: "LBCI",
    language: "Arabic",
    lang: "ar",
    url: "https://t.me/LBCI_NEWS/222931",
    translation: "Health Ministry reports that the number of martyrs from Israeli attacks in southern Lebanon has risen to 15.",
    original: "وزارة الصحة: ارتفاع عدد شهداء الاعتداءات الاسرائيلية في جنوب لبنان الى 15",
  },
  {
    outlet: "Channel 14",
    language: "Hebrew",
    lang: "he",
    url: "https://t.me/Channel14_News/30692",
    translation: "Arab report says 15 killed by IDF fire in southern Lebanon.",
    original: 'דיווח ערבי: 15 הרוגים מירי צה"ל בדרום לבנון',
  },
  {
    outlet: "Ynet",
    language: "Hebrew",
    lang: "he",
    url: "https://t.me/ynetalerts/45112",
    translation: "Hezbollah is stirring up a provocation in southern Lebanon. Why does Israel say it still cannot withdraw?",
    original: "חיזבאללה מעורר פרובוקציה בדרום לבנון - ובישראל מסבירים: למה עדיין לא ניתן לסגת?",
  },
];

function KeywordWindows() {
  const [events, setEvents] = useState<EventEntry[] | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/v3/event-coverage", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : [])
      .then((data) => setEvents(Array.isArray(data) ? data : []))
      .catch(() => {
        if (!controller.signal.aborted) setEvents([]);
      });
    return () => controller.abort();
  }, []);

  if (!events) return <p role="status">Loading keyword counts…</p>;
  if (!events.length) return <p role="status">Keyword counts are unavailable.</p>;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {events.map((event) => (
        <div key={event.event_id} className="min-w-0">
          <h4 className="font-semibold">{windows[event.event_id] ?? event.date_center}</h4>
          <p className="text-xs text-muted">{event.date_center} ± {event.window_days} days</p>
          {groups.map(({ key, label, color }) => {
            const row = event.source_groups[key];
            if (!row?.total_messages) return <p key={key}>{label} unavailable</p>;
            const rate = 100 * row.keyword_hits / row.total_messages;
            return (
              <div key={key} className="mt-3">
                <div className="flex flex-wrap justify-between gap-x-2 text-sm">
                  <span>{label}</span>
                  <span className="font-mono text-xs tabular-nums">
                    {row.keyword_hits.toLocaleString("en-US")} / {row.total_messages.toLocaleString("en-US")} ({rate.toFixed(2)}%)
                  </span>
                </div>
                <div className="mt-1 h-2 bg-surface-2" aria-hidden="true">
                  <div className={`h-full ${color}`} style={{ width: `${rate}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function EventCoverageComparison() {
  return (
    <TracedCard className="p-4 md:p-7">
      <p className="mb-2 text-xs text-primary">EX-MW-05 / 26 January 2025</p>
      <h2 className="text-balance text-2xl font-bold md:text-3xl">Which fact led the story?</h2>
      <p className="mt-3 max-w-prose leading-relaxed">
        As people returned to southern Lebanon, LBCI and Channel 14 both reported 15 deaths.
        Ynet led with a reason for Israeli forces to stay. Its article included the death toll.
      </p>
      <p className="mt-4 text-sm text-muted">
        Selected Telegram posts in AI translation. The figures were provisional.
      </p>
      <ul className="mt-3 divide-y divide-borderc border-y border-borderc">
        {dispatches.map((post) => (
          <li key={post.url} className="grid gap-1 pt-4 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-6">
            <div>
              <a className="text-primary underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary active:text-archive" href={post.url}>{post.outlet}</a>
              <span className="ml-2 text-xs text-muted">{post.language}</span>
            </div>
            <div>
              <blockquote className="max-w-prose text-lg leading-snug">{post.translation}</blockquote>
              <details>
                <summary className="cursor-pointer py-3 text-sm text-primary hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary active:text-archive">Read the original {post.language}</summary>
                <p dir="rtl" lang={post.lang} className="pb-4 text-lg">{post.original}</p>
              </details>
            </div>
          </li>
        ))}
      </ul>
      <div className="my-5 grid max-w-prose gap-3 leading-relaxed">
        <p>
          LBCI named the ministry and called the dead “martyrs.” Channel 14 attributed the toll to
          an “Arab report” and explicitly named Israeli fire. The <a className="text-primary underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary active:text-archive" href="https://www.ynet.co.il/news/article/b1xaokxu1e">Ynet article</a> reported
          Lebanese accounts of displaced people trying to return home alongside Israeli claims that
          troops fired only at people who posed a threat.
        </p>
        <p>
          <a className="text-primary underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary active:text-archive" href="https://peacekeeping.un.org/en/node/128346">UNIFIL’s statement that day</a> described
          reports of civilian returns and casualties from Israeli fire. It gave no death toll.
        </p>
      </div>
      <details className="border-t border-borderc">
        <summary className="cursor-pointer py-3 text-sm text-primary hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary active:text-archive">Why we withdrew the 64× comparison</summary>
        <p className="mb-4 max-w-prose text-sm leading-relaxed">
          We previously called keyword matches coverage. All three Hebrew matches in the January
          window were unrelated. A Hebrew search fragment matched part of the word for “we learned”
          in all three. The search missed Channel 14’s report above. Arabic matches included a traffic accident.
          These counts cannot tell us how often outlets covered the event.
        </p>
        <h3 className="font-semibold">Raw keyword matches across four periods</h3>
        <p className="mb-5 mt-2 max-w-prose text-sm leading-relaxed text-muted">
          Each bar shows the share of messages matching at least one search term, from 0 to 100%.
          The Hebrew sample combines Channel 14 and Ynet. The Arabic sample combines LBCI,
          Al Jadeed, Al-Manar and Al Mayadeen. Each period uses different search terms.
        </p>
        <KeywordWindows />
      </details>
    </TracedCard>
  );
}
