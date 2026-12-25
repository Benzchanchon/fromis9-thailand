import type { PerformanceCategory } from "../types/content";

export const performancesPageContent = {
  eyebrow: "VIDEOS",
  title: "ผลงาน",
  subtitle: "MV การแสดง และเบื้องหลัง พร้อมคำอธิบายภาษาไทย",
  archiveEyebrow: "PERFORMANCE ARCHIVE",
  archiveTitle: "วิดีโอทั้งหมด",
} as const;

export const performanceCategories: readonly PerformanceCategory[] = [
  "MV",
  "Special Stage",
  "Cover",
  "Behind the Scenes",
  "Other",
];

export const performanceFilters = [
  { id: "all", label: "ทั้งหมด" },
  ...performanceCategories.map((category) => ({
    id: category,
    label: category,
  })),
];

export const loadMoreLabel = "โหลดวิดีโอเพิ่ม";
