import type { PerformanceCategory } from "../types/content";

export const performancesPageContent = {
  eyebrow: "PERFORMANCES",
  title: "Performances",
  subtitle: "รวมการแสดง คอนเทนต์พิเศษและเบื้องหลังของ fromis_9",
  archiveEyebrow: "PERFORMANCE ARCHIVE",
  archiveTitle: "All Performances",
} as const;

export const performanceCategories: readonly PerformanceCategory[] = [
  "MV",
  "Special Stage",
  "Cover",
  "Behind the Scenes",
  "Other",
];

export const performanceFilters = [
  { id: "all", label: "All" },
  ...performanceCategories.map((category) => ({
    id: category,
    label: category,
  })),
];

export const loadMoreLabel = "Load More Performances";
