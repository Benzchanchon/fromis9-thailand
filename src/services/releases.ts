import { getSupabase, unwrap, withTimeout } from "../lib/supabase";
import type { ReleaseSummary } from "../types/content";

interface ReleaseRow {
  title: string;
  release_type: string;
  release_date: string;
  description: string | null;
  artwork_url: string | null;
  artwork_alt: string | null;
  spotify_url: string | null;
  youtube_url: string | null;
}

export async function getLatestRelease(
  signal: AbortSignal,
): Promise<ReleaseSummary | null> {
  const rows = unwrap(
    await getSupabase()
      .from("releases")
      .select(
        "title, release_type, release_date, description, artwork_url, artwork_alt, spotify_url, youtube_url",
      )
      .order("release_date", { ascending: false })
      .limit(1)
      .abortSignal(withTimeout(signal))
      .overrideTypes<ReleaseRow[], { merge: false }>(),
  );
  const row = rows[0];
  if (!row) return null;
  return {
    releaseType: row.release_type,
    title: row.title,
    releaseDate: row.release_date,
    description: row.description ?? "",
    artworkSrc: row.artwork_url ?? "",
    artworkAlt: row.artwork_alt ?? row.title,
    spotifyUrl: row.spotify_url ?? "",
    youtubeUrl: row.youtube_url ?? "",
    spotifyButtonText: "Listen on Spotify",
    youtubeButtonText: "Watch on YouTube",
  };
}
