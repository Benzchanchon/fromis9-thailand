import type { PerformanceSummary } from "../types/content";

export function getYouTubeThumbnail(
  videoId: string,
  quality: "maxresdefault" | "hqdefault" = "maxresdefault",
) {
  return `https://i.ytimg.com/vi/${videoId}/${quality}.jpg`;
}

/** Expects items sorted newest first. */
export function getFeaturedPerformance(items: readonly PerformanceSummary[]) {
  const item = items.find((performance) => performance.featured);
  return item
    ? {
        eyebrow: "FEATURED PERFORMANCE",
        date: item.date,
        title: item.title,
        summary: item.summary,
        imageLabel: item.thumbnailAlt,
        imageSrc: getYouTubeThumbnail(item.youtubeVideoId),
        imageFallbackSrc: getYouTubeThumbnail(item.youtubeVideoId, "hqdefault"),
        imageAlt: item.thumbnailAlt,
        actionText: "Watch Performance",
        actionHref: item.videoUrl,
        actionExternal: true,
      }
    : undefined;
}
