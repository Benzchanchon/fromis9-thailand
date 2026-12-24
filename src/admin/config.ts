export type FieldKind =
  | "text"
  | "textarea"
  | "date"
  | "number"
  | "select"
  | "checkbox"
  | "tags"
  | "lines"
  | "image"
  | "youtube"
  | "release"
  | "slug";

export interface FieldConfig {
  name: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  /** For select fields. An empty string option means "not set". */
  options?: readonly string[];
  /** Suggestions shown under a text field (datalist). */
  suggestions?: readonly string[];
  hint?: string;
  rows?: number;
  /** Storage folder for image fields, inside the images bucket. */
  folder?: string;
  /** Slug fields: the field whose text the slug button reads. */
  slugSource?: string;
  /** Only editable when creating a row (manual ids). */
  newOnly?: boolean;
}

export type SectionKey =
  | "news"
  | "performances"
  | "members"
  | "history"
  | "releases";

export interface SectionConfig {
  key: SectionKey;
  table: string;
  title: string;
  /** "date": id is YYYYMMDD from dateField, given by claim_content_id. */
  idMode: "date" | "manual";
  dateField?: string;
  /** Column shown as the row's name in the list. */
  labelField: string;
  /** Extra columns shown in the list. */
  listColumns: readonly { name: string; label: string }[];
  orderBy: readonly { column: string; ascending: boolean }[];
  statusOptions?: readonly { value: string; label: string }[];
  /** Columns checked for duplicates before saving (unique in the database). */
  uniqueFields: readonly string[];
  /** Member tags stored in a join table. */
  memberJoin?: { table: string; key: string };
  fields: readonly FieldConfig[];
  defaults: Record<string, unknown>;
}

const newsStatus = [
  { value: "draft", label: "ฉบับร่าง" },
  { value: "published", label: "เผยแพร่" },
  { value: "rejected", label: "ไม่ใช้" },
] as const;

const performanceStatus = [
  { value: "draft", label: "ฉบับร่าง" },
  { value: "published", label: "เผยแพร่" },
] as const;

export const sections: readonly SectionConfig[] = [
  {
    key: "news",
    table: "news",
    title: "ข่าว",
    idMode: "date",
    dateField: "news_date",
    labelField: "title_th",
    listColumns: [
      { name: "news_date", label: "วันที่" },
      { name: "category", label: "หมวด" },
    ],
    orderBy: [
      { column: "news_date", ascending: false },
      { column: "id", ascending: false },
    ],
    statusOptions: newsStatus,
    uniqueFields: ["slug", "source_url"],
    memberJoin: { table: "news_members", key: "news_id" },
    defaults: { status: "draft", category: "Other", featured: false },
    fields: [
      { name: "status", label: "สถานะ", kind: "select", options: newsStatus.map((s) => s.value), required: true },
      { name: "news_date", label: "วันที่ข่าว", kind: "date", required: true },
      { name: "title_th", label: "หัวข้อ (ไทย)", kind: "text", required: true },
      { name: "title_original", label: "หัวข้อต้นฉบับ", kind: "text" },
      { name: "slug", label: "Slug (ลิงก์)", kind: "slug", required: true, slugSource: "title_original", hint: "ตัวอักษรอังกฤษพิมพ์เล็ก ตัวเลข และขีด เช่น fromis9-new-single" },
      { name: "summary_th", label: "สรุปสั้น", kind: "textarea", rows: 3, required: true },
      { name: "body_th", label: "เนื้อหา", kind: "textarea", rows: 12, hint: "เว้นบรรทัดว่างหนึ่งบรรทัดเพื่อขึ้นย่อหน้าใหม่ เขียนสรุปด้วยคำของเราเอง ไม่คัดลอกบทความต้นฉบับทั้งบท" },
      { name: "category", label: "หมวด", kind: "select", options: ["Releases", "Updates", "Tour", "Events", "Other"], required: true },
      { name: "featured", label: "ข่าวเด่น", kind: "checkbox" },
      { name: "image_url", label: "รูป", kind: "image", folder: "news" },
      { name: "image_alt", label: "คำอธิบายรูป", kind: "text" },
      { name: "source_name", label: "ชื่อแหล่งข่าว", kind: "text", required: true, suggestions: ["Allkpop", "Soompi", "Naver"] },
      { name: "source_url", label: "ลิงก์ข่าวต้นฉบับ", kind: "text", required: true },
    ],
  },
  {
    key: "performances",
    table: "performances",
    title: "วิดีโอ",
    idMode: "date",
    dateField: "performance_date",
    labelField: "title",
    listColumns: [
      { name: "performance_date", label: "วันที่" },
      { name: "category", label: "หมวด" },
    ],
    orderBy: [
      { column: "performance_date", ascending: false },
      { column: "id", ascending: false },
    ],
    statusOptions: performanceStatus,
    uniqueFields: ["slug", "youtube_video_id"],
    memberJoin: { table: "performance_members", key: "performance_id" },
    defaults: { status: "published", category: "Other", featured: false, tags: [] },
    fields: [
      { name: "status", label: "สถานะ", kind: "select", options: performanceStatus.map((s) => s.value), required: true },
      { name: "performance_date", label: "วันที่", kind: "date", required: true },
      { name: "youtube_video_id", label: "YouTube", kind: "youtube", required: true, hint: "วางลิงก์ YouTube หรือรหัสวิดีโอก็ได้" },
      { name: "title", label: "ชื่อวิดีโอ", kind: "text", required: true },
      { name: "slug", label: "Slug (ลิงก์)", kind: "slug", required: true, slugSource: "title" },
      { name: "category", label: "หมวด", kind: "select", options: ["MV", "Special Stage", "Cover", "Behind the Scenes", "Other"], required: true },
      { name: "summary_th", label: "สรุปสั้น", kind: "textarea", rows: 3 },
      { name: "description_th", label: "รายละเอียด", kind: "textarea", rows: 6 },
      { name: "thumbnail_alt", label: "คำอธิบายภาพปก", kind: "text" },
      { name: "tags", label: "แท็ก", kind: "tags", hint: "คั่นด้วยจุลภาคหรือขึ้นบรรทัดใหม่" },
      { name: "release_id", label: "อัลบั้มที่เกี่ยวข้อง", kind: "release" },
      { name: "featured", label: "แสดงในหน้าสมาชิก (เด่น)", kind: "checkbox" },
    ],
  },
  {
    key: "members",
    table: "members",
    title: "สมาชิก",
    idMode: "manual",
    labelField: "stage_name",
    listColumns: [
      { name: "status", label: "สถานะ" },
      { name: "sort_order", label: "ลำดับ" },
    ],
    orderBy: [
      { column: "status", ascending: true },
      { column: "sort_order", ascending: true },
    ],
    uniqueFields: ["slug"],
    defaults: { status: "current", positions: [], sort_order: "0" },
    fields: [
      { name: "id", label: "รหัส", kind: "text", required: true, newOnly: true, hint: "ภาษาอังกฤษพิมพ์เล็ก เช่น nagyung แก้ไม่ได้หลังบันทึก" },
      { name: "slug", label: "Slug (ลิงก์)", kind: "slug", required: true, slugSource: "stage_name" },
      { name: "status", label: "สถานะ", kind: "select", options: ["current", "former"], required: true },
      { name: "sort_order", label: "ลำดับการแสดง", kind: "number", required: true },
      { name: "stage_name", label: "ชื่อในวง", kind: "text", required: true },
      { name: "stage_name_th", label: "ชื่อในวง (ไทย)", kind: "text" },
      { name: "full_name", label: "ชื่อจริง", kind: "text" },
      { name: "full_name_th", label: "ชื่อจริง (ไทย)", kind: "text" },
      { name: "korean_name", label: "ชื่อเกาหลี", kind: "text" },
      { name: "birth_date", label: "วันเกิด", kind: "date" },
      { name: "positions", label: "ตำแหน่ง", kind: "tags", hint: "คั่นด้วยจุลภาคหรือขึ้นบรรทัดใหม่" },
      { name: "height_cm", label: "ส่วนสูง (ซม.)", kind: "number" },
      { name: "weight_kg", label: "น้ำหนัก (กก.)", kind: "number" },
      { name: "blood_type", label: "กรุ๊ปเลือด", kind: "select", options: ["", "A", "B", "AB", "O"] },
      { name: "mbti", label: "MBTI", kind: "text" },
      { name: "emoji", label: "อีโมจิ", kind: "text" },
      { name: "instagram_url", label: "Instagram", kind: "text" },
      { name: "biography_th", label: "ประวัติ", kind: "textarea", rows: 6 },
      { name: "image_url", label: "รูป", kind: "image", folder: "members" },
      { name: "image_alt", label: "คำอธิบายรูป", kind: "text" },
      { name: "image_credit", label: "เครดิตรูป", kind: "text" },
      { name: "image_source_url", label: "ลิงก์ที่มาของรูป", kind: "text" },
      { name: "joined_date", label: "วันที่เข้าวง", kind: "date" },
      { name: "left_date", label: "วันที่ออกจากวง", kind: "date" },
    ],
  },
  {
    key: "history",
    table: "history_events",
    title: "ประวัติ",
    idMode: "date",
    dateField: "event_date",
    labelField: "title",
    listColumns: [
      { name: "date_label", label: "วันที่" },
      { name: "category", label: "หมวด" },
    ],
    orderBy: [{ column: "id", ascending: false }],
    uniqueFields: ["slug"],
    defaults: { summary_th: [], source_urls: [] },
    fields: [
      { name: "event_date", label: "วันที่", kind: "date", required: true },
      { name: "date_label", label: "วันที่ที่แสดงบนเว็บ", kind: "text", required: true, hint: "เช่น 24 มกราคม 2018 หรือ มิถุนายน–ตุลาคม 2018" },
      { name: "title", label: "หัวข้อ", kind: "text", required: true },
      { name: "slug", label: "Slug (ลิงก์)", kind: "slug", required: true, slugSource: "title" },
      { name: "category", label: "หมวด", kind: "text", required: true, suggestions: ["ORIGINS", "PRE-DEBUT", "DEBUT", "NEW ERA", "RELEASE"] },
      { name: "summary_th", label: "เนื้อหา", kind: "lines", rows: 6, hint: "หนึ่งย่อหน้าต่อหนึ่งบรรทัด" },
      { name: "image_url", label: "รูป", kind: "image", folder: "history" },
      { name: "image_alt", label: "คำอธิบายรูป", kind: "text" },
      { name: "image_credit", label: "เครดิตรูป", kind: "text" },
      { name: "image_source_url", label: "ลิงก์ที่มาของรูป", kind: "text" },
      { name: "source_urls", label: "แหล่งอ้างอิง", kind: "lines", rows: 3, hint: "หนึ่งลิงก์ต่อหนึ่งบรรทัด" },
    ],
  },
  {
    key: "releases",
    table: "releases",
    title: "ผลงาน",
    idMode: "date",
    dateField: "release_date",
    labelField: "title",
    listColumns: [
      { name: "release_date", label: "วันที่" },
      { name: "release_type", label: "ประเภท" },
    ],
    orderBy: [{ column: "release_date", ascending: false }],
    uniqueFields: ["slug"],
    defaults: { release_type: "Single" },
    fields: [
      { name: "release_date", label: "วันวางจำหน่าย", kind: "date", required: true },
      { name: "title", label: "ชื่อผลงาน", kind: "text", required: true },
      { name: "slug", label: "Slug (ลิงก์)", kind: "slug", required: true, slugSource: "title" },
      { name: "release_type", label: "ประเภท", kind: "select", options: ["Single", "Mini Album", "Album", "Special Album", "OST", "Other"], required: true },
      { name: "title_track", label: "เพลงหลัก", kind: "text" },
      { name: "description", label: "คำอธิบาย", kind: "textarea", rows: 5 },
      { name: "artwork_url", label: "ภาพปก", kind: "image", folder: "releases" },
      { name: "artwork_alt", label: "คำอธิบายภาพปก", kind: "text" },
      { name: "spotify_url", label: "Spotify", kind: "text" },
      { name: "youtube_url", label: "YouTube", kind: "text" },
    ],
  },
];

export function getSection(key: string | undefined): SectionConfig | undefined {
  return sections.find((section) => section.key === key);
}
