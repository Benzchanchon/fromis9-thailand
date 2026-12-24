import { useId, useState, type ChangeEvent } from "react";
import { check, getAdminClient } from "./adminClient";
import styles from "./admin.module.css";

const maxBytes = 10 * 1024 * 1024;
const allowedTypes = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"];

function storageName(file: File) {
  const dot = file.name.lastIndexOf(".");
  const base = (dot > 0 ? file.name.slice(0, dot) : file.name)
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50) || "image";
  const ext = dot > 0 ? file.name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "") : "";
  const stamp = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
  return `${stamp}-${base}${ext ? `.${ext}` : ""}`;
}

interface ImageFieldProps {
  label: string;
  folder: string;
  value: string;
  onChange: (value: string) => void;
}

/** Image URL with an upload button that puts the file in the images bucket. */
export function ImageField({ label, folder, value, onChange }: ImageFieldProps) {
  const inputId = useId();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError(null);
    if (!allowedTypes.includes(file.type)) {
      setError("รองรับเฉพาะไฟล์ PNG, JPG, WebP, GIF หรือ AVIF");
      return;
    }
    if (file.size > maxBytes) {
      setError("ไฟล์ใหญ่เกิน 10 MB");
      return;
    }
    setUploading(true);
    try {
      const bucket = getAdminClient().storage.from("images");
      const path = `${folder}/${storageName(file)}`;
      check(await bucket.upload(path, file, { contentType: file.type, upsert: false }));
      onChange(bucket.getPublicUrl(path).data.publicUrl);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "อัปโหลดไม่สำเร็จ");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className={styles.field}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
      <div className={styles.imageRow}>
        {value ? (
          <img src={value} alt="" className={styles.imagePreview} />
        ) : (
          <div className={styles.imageEmpty}>ไม่มีรูป</div>
        )}
        <div className={styles.imageControls}>
          <input
            id={inputId}
            className={styles.input}
            type="url"
            value={value}
            placeholder="https://…"
            onChange={(event) => onChange(event.target.value)}
          />
          <div className={styles.inlineActions}>
            <label className={styles.secondaryButton}>
              {uploading ? "กำลังอัปโหลด…" : "อัปโหลดรูป"}
              <input
                type="file"
                accept={allowedTypes.join(",")}
                className={styles.hiddenFile}
                onChange={upload}
                disabled={uploading}
              />
            </label>
            {value ? (
              <button type="button" className={styles.linkButton} onClick={() => onChange("")}>
                เอารูปออก
              </button>
            ) : null}
          </div>
          {error ? <p className={styles.error}>{error}</p> : null}
        </div>
      </div>
    </div>
  );
}
