import { getSupabase, unwrap, withTimeout } from "../lib/supabase";
import type { NewsCategory, NewsItem } from "../types/content";

interface NewsRow {
  slug: string;
  title_th: string;
  summary_th: string | null;
  body_th: string | null;
  category: NewsCategory;
  image_url: string | null;
  image_alt: string | null;
  source_name: string | null;
  source_url: string | null;
  news_date: string;
  featured: boolean;
}

const newsColumns =
  "slug, title_th, summary_th, body_th, category, image_url, image_alt, source_name, source_url, news_date, featured";

function toNewsItem(row: NewsRow): NewsItem {
  return {
    slug: row.slug,
    title: row.title_th,
    date: row.news_date,
    category: row.category,
    featured: row.featured,
    image: row.image_url ?? "",
    imageAlt: row.image_alt ?? row.title_th,
    summary: row.summary_th ?? "",
    article: (row.body_th ?? "")
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean),
    sourceName: row.source_name ?? "",
    sourceUrl: row.source_url ?? "",
  };
}

/** Published news, newest first (RLS also hides unpublished rows from visitors). */
export async function getNews(
  signal: AbortSignal,
  limit?: number,
): Promise<NewsItem[]> {
  let query = getSupabase()
    .from("news")
    .select(newsColumns)
    .eq("status", "published")
    .order("news_date", { ascending: false })
    .order("id", { ascending: false });
  if (limit !== undefined) query = query.limit(limit);
  const rows = unwrap(
    await query
      .abortSignal(withTimeout(signal))
      .overrideTypes<NewsRow[], { merge: false }>(),
  );
  return rows.map(toNewsItem);
}

/** The related and previous/next links need the full list, so one query serves all. */
export async function getNewsDetail(slug: string, signal: AbortSignal) {
  const items = await getNews(signal);
  return { article: items.find((item) => item.slug === slug) ?? null, items };
}
