import { videoStartSeconds } from "../data/mediaOverrides";
import { getSupabase, unwrap, withTimeout } from "../lib/supabase";
import type { PerformanceCategory, PerformanceSummary } from "../types/content";

interface PerformanceRow {
  slug: string;
  title: string;
  summary_th: string | null;
  category: PerformanceCategory;
  youtube_video_id: string;
  thumbnail_alt: string | null;
  performance_date: string;
  featured: boolean;
}

const performanceColumns =
  "slug, title, summary_th, category, youtube_video_id, thumbnail_alt, performance_date, featured";

function toPerformanceItem(row: PerformanceRow): PerformanceSummary {
  const start = videoStartSeconds[row.youtube_video_id];
  return {
    id: row.slug,
    title: row.title,
    date: row.performance_date,
    category: row.category,
    videoUrl: `https://www.youtube.com/watch?v=${row.youtube_video_id}${
      start ? `&t=${start}s` : ""
    }`,
    youtubeVideoId: row.youtube_video_id,
    thumbnailAlt: row.thumbnail_alt ?? row.title,
    featured: row.featured,
    summary: row.summary_th ?? "",
  };
}

/** Published performances, newest first. */
export async function getPerformances(
  signal: AbortSignal,
): Promise<PerformanceSummary[]> {
  const rows = unwrap(
    await getSupabase()
      .from("performances")
      .select(performanceColumns)
      .eq("status", "published")
      .order("performance_date", { ascending: false })
      .order("id", { ascending: false })
      .abortSignal(withTimeout(signal))
      .overrideTypes<PerformanceRow[], { merge: false }>(),
  );
  return rows.map(toPerformanceItem);
}

export async function getFeaturedPerformancesByMember(
  memberId: string,
  signal: AbortSignal,
  limit = 3,
): Promise<PerformanceSummary[]> {
  const rows = unwrap(
    await getSupabase()
      .from("performances")
      .select(`${performanceColumns}, performance_members!inner(member_id)`)
      .eq("performance_members.member_id", memberId)
      .eq("status", "published")
      .eq("featured", true)
      .order("performance_date", { ascending: false })
      .order("id", { ascending: false })
      .limit(limit)
      .abortSignal(withTimeout(signal))
      .overrideTypes<PerformanceRow[], { merge: false }>(),
  );
  return rows.map(toPerformanceItem);
}
