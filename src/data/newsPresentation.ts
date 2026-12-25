import type { NewsCategory } from "../types/content";

export const newsCategories: readonly NewsCategory[] = [
  "Releases",
  "Updates",
  "Tour",
  "Events",
  "Other",
];

/** Thai labels for the news categories stored in Supabase. */
export const newsCategoryLabels: Record<NewsCategory, string> = {
  Releases: "ผลงาน",
  Updates: "อัปเดต",
  Tour: "ทัวร์",
  Events: "กิจกรรม",
  Other: "อื่น ๆ",
};

export const newsFilters = [
  { id: "all", label: "ทั้งหมด" },
  ...newsCategories.map((category) => ({
    id: category,
    label: newsCategoryLabels[category],
  })),
];

export const newsPageContent = {
  eyebrow: "NEWS · แปลไทย",
  title: "ข่าว fromis_9",
  subtitle: "ข่าวแปลไทยล่าสุด เรียงจากใหม่ไปเก่า แยกตามหมวดให้หาง่าย",
  archiveEyebrow: "NEWS ARCHIVE",
  archiveTitle: "ข่าวทั้งหมด",
} as const;

export const loadMoreNewsLabel = "โหลดข่าวเพิ่ม";
