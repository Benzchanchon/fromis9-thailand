import type { FieldConfig, SectionConfig } from "./config";

export type FormValue = string | boolean;
export type FormValues = Record<string, FormValue>;
export type Row = Record<string, unknown>;

/** Database row -> values the form inputs hold (strings and booleans). */
export function toFormValues(section: SectionConfig, row: Row): FormValues {
  const values: FormValues = {};
  for (const field of section.fields) {
    const raw = row[field.name];
    if (field.kind === "checkbox") {
      values[field.name] = raw === true;
    } else if (field.kind === "tags") {
      values[field.name] = Array.isArray(raw) ? raw.join(", ") : "";
    } else if (field.kind === "lines") {
      values[field.name] = Array.isArray(raw) ? raw.join("\n") : "";
    } else if (field.kind === "date") {
      values[field.name] = typeof raw === "string" ? raw.slice(0, 10) : "";
    } else {
      values[field.name] = raw === null || raw === undefined ? "" : String(raw);
    }
  }
  return values;
}

export function youtubeId(value: string) {
  const trimmed = value.trim();
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/,
  );
  return match ? match[1] : trimmed;
}

export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function splitItems(value: string, pattern: RegExp) {
  return value
    .split(pattern)
    .map((item) => item.trim())
    .filter(Boolean);
}

function toDbValue(field: FieldConfig, value: FormValue | undefined): unknown {
  if (field.kind === "checkbox") return value === true;
  const text = typeof value === "string" ? value.trim() : "";
  switch (field.kind) {
    case "tags":
      return splitItems(text, /[\n,]/);
    case "lines":
      return splitItems(text, /\n/);
    case "number":
      return text === "" ? null : Number(text);
    case "youtube":
      return youtubeId(text);
    default:
      return text === "" ? null : text;
  }
}

/** Form values -> columns to write. Fields that can't change (newOnly) are left out on edit. */
export function toDbPayload(
  section: SectionConfig,
  values: FormValues,
  isNew: boolean,
): Row {
  const payload: Row = {};
  for (const field of section.fields) {
    if (field.newOnly && !isNew) continue;
    payload[field.name] = toDbValue(field, values[field.name]);
  }
  return payload;
}

/** Returns a Thai error message, or null when the form can be saved. */
export function validate(section: SectionConfig, values: FormValues): string | null {
  for (const field of section.fields) {
    const value = values[field.name];
    if (field.required && field.kind !== "checkbox") {
      if (typeof value !== "string" || value.trim() === "") {
        return `กรุณากรอก “${field.label}”`;
      }
    }
    if (typeof value !== "string" || value.trim() === "") continue;
    if (field.kind === "number" && Number.isNaN(Number(value.trim()))) {
      return `“${field.label}” ต้องเป็นตัวเลข`;
    }
    if (field.kind === "slug" && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.trim())) {
      return `“${field.label}” ใช้ได้แค่ a-z 0-9 และขีด (-)`;
    }
    if (field.name === "id" && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.trim())) {
      return `“${field.label}” ใช้ได้แค่ a-z 0-9 และขีด (-)`;
    }
    if (field.kind === "youtube" && !/^[\w-]{11}$/.test(youtubeId(value))) {
      return "ลิงก์หรือรหัส YouTube ไม่ถูกต้อง";
    }
  }
  return null;
}
