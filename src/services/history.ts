import { historyImagePositions } from "../data/mediaOverrides";
import { getSupabase, unwrap, withTimeout } from "../lib/supabase";
import type { HistoryEntry } from "../types/history";

interface HistoryRow {
  slug: string;
  event_date: string;
  date_label: string;
  title: string;
  summary_th: string[] | null;
  category: string;
  image_url: string | null;
  image_alt: string | null;
  image_credit: string | null;
  image_source_url: string | null;
  source_urls: string[] | null;
}

/** Oldest first. event_date is text: YYYY-MM when only the month is confirmed. */
export async function getHistoryEntries(
  signal: AbortSignal,
): Promise<HistoryEntry[]> {
  const rows = unwrap(
    await getSupabase()
      .from("history_events")
      .select(
        "slug, event_date, date_label, title, summary_th, category, image_url, image_alt, image_credit, image_source_url, source_urls",
      )
      .order("event_date")
      .order("id")
      .abortSignal(withTimeout(signal))
      .overrideTypes<HistoryRow[], { merge: false }>(),
  );
  return rows.map((row) => ({
    id: row.slug,
    year: Number(row.event_date.slice(0, 4)),
    date: row.event_date,
    dateLabel: row.date_label,
    title: row.title,
    summaryTh: row.summary_th ?? [],
    category: row.category,
    image: {
      src: row.image_url ?? "",
      alt: row.image_alt ?? row.title,
      sourceUrl: row.image_source_url ?? "",
      credit: row.image_credit ?? "",
      objectPosition: historyImagePositions[row.slug],
    },
    sourceUrls: row.source_urls ?? [],
  }));
}
