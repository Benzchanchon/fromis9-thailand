import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { check, getAdminClient } from "./adminClient";
import type { FieldConfig, SectionConfig } from "./config";
import {
  slugify,
  toDbPayload,
  toFormValues,
  validate,
  type FormValue,
  type FormValues,
  type Row,
} from "./formValues";
import { ImageField } from "./ImageField";
import styles from "./admin.module.css";

interface Option {
  id: string;
  label: string;
  group?: string;
}

interface Loaded {
  values: FormValues;
  original: Row | null;
  memberIds: string[];
}

interface AdminFormProps {
  section: SectionConfig;
  /** Undefined when creating a new row. */
  id?: string;
}

async function loadRow(section: SectionConfig, id: string | undefined): Promise<Loaded> {
  if (!id) {
    return { values: toFormValues(section, section.defaults), original: null, memberIds: [] };
  }
  const client = getAdminClient();
  const row = check(
    await client.from(section.table).select("*").eq("id", id).maybeSingle(),
  ) as Row | null;
  if (!row) throw new Error("ไม่พบรายการนี้ อาจถูกลบหรือเปลี่ยนรหัสไปแล้ว");
  let memberIds: string[] = [];
  if (section.memberJoin) {
    const links = check(
      await client
        .from(section.memberJoin.table)
        .select("member_id")
        .eq(section.memberJoin.key, id),
    ) as { member_id: string }[];
    memberIds = links.map((link) => link.member_id);
  }
  return { values: toFormValues(section, row), original: row, memberIds };
}

export function AdminForm({ section, id }: AdminFormProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const justSaved = (location.state as { saved?: boolean } | null)?.saved === true;
  const isNew = id === undefined;
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [values, setValues] = useState<FormValues>({});
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const [members, setMembers] = useState<Option[]>([]);
  const [releases, setReleases] = useState<Option[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ kind: "error" | "ok"; text: string } | null>(
    justSaved ? { kind: "ok", text: "บันทึกแล้ว" } : null,
  );

  useEffect(() => {
    let cancelled = false;
    setLoaded(null);
    setLoadError(null);
    loadRow(section, id).then(
      (result) => {
        if (cancelled) return;
        setLoaded(result);
        setValues(result.values);
        setMemberIds(result.memberIds);
      },
      (error: unknown) => {
        if (!cancelled) setLoadError(error instanceof Error ? error.message : String(error));
      },
    );
    return () => {
      cancelled = true;
    };
  }, [section, id]);

  const needsReleases = section.fields.some((field) => field.kind === "release");

  useEffect(() => {
    const client = getAdminClient();
    if (section.memberJoin) {
      client
        .from("members")
        .select("id, stage_name, status")
        .order("status")
        .order("sort_order")
        .then(({ data }) =>
          setMembers(
            ((data ?? []) as { id: string; stage_name: string; status: string }[]).map((m) => ({
              id: m.id,
              label: m.stage_name,
              group: m.status,
            })),
          ),
        );
    }
    if (needsReleases) {
      client
        .from("releases")
        .select("id, title, release_date")
        .order("release_date", { ascending: false })
        .then(({ data }) =>
          setReleases(
            ((data ?? []) as { id: string; title: string; release_date: string }[]).map((r) => ({
              id: r.id,
              label: `${r.title} (${r.release_date.slice(0, 4)})`,
            })),
          ),
        );
    }
  }, [section, needsReleases]);

  function setValue(name: string, value: FormValue) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function findDuplicates(payload: Row, currentId: string | undefined) {
    const client = getAdminClient();
    for (const column of section.uniqueFields) {
      const value = payload[column];
      if (value === null || value === undefined || value === "") continue;
      let query = client.from(section.table).select("id").eq(column, value as string);
      if (currentId) query = query.neq("id", currentId);
      const rows = check(await query.limit(1)) as { id: string }[];
      if (rows.length > 0) {
        const label = section.fields.find((field) => field.name === column)?.label ?? column;
        return `“${label}” ซ้ำกับรายการ ${rows[0].id}`;
      }
    }
    return null;
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!loaded) return;
    setMessage(null);
    const problem = validate(section, values);
    if (problem) {
      setMessage({ kind: "error", text: problem });
      return;
    }
    setSaving(true);
    try {
      const client = getAdminClient();
      const payload = toDbPayload(section, values, isNew);
      const duplicate = await findDuplicates(payload, id);
      if (duplicate) {
        setMessage({ kind: "error", text: duplicate });
        return;
      }

      // Publishing for the first time stamps published_at.
      if (section.key === "news" && payload.status === "published" && !loaded.original?.published_at) {
        payload.published_at = new Date().toISOString();
      }

      let savedId: string;
      const dateField = section.dateField;
      const dateChanged =
        !isNew && dateField !== undefined &&
        String(loaded.original?.[dateField] ?? "").slice(0, 10) !== payload[dateField];

      if (section.idMode === "date" && dateField && (isNew || dateChanged)) {
        savedId = check(
          await client.rpc("claim_content_id", {
            p_table: section.table,
            p_date: payload[dateField],
          }),
        ) as string;
      } else {
        savedId = isNew ? String(payload.id) : (id as string);
      }

      if (isNew) {
        check(await client.from(section.table).insert({ ...payload, id: savedId }));
      } else {
        const changes = savedId !== id ? { ...payload, id: savedId } : payload;
        check(await client.from(section.table).update(changes).eq("id", id as string));
      }

      if (section.memberJoin) {
        const join = section.memberJoin;
        check(await client.from(join.table).delete().eq(join.key, savedId));
        if (memberIds.length > 0) {
          check(
            await client
              .from(join.table)
              .insert(memberIds.map((memberId) => ({ [join.key]: savedId, member_id: memberId }))),
          );
        }
      }

      setMessage({ kind: "ok", text: "บันทึกแล้ว" });
      if (savedId !== id) {
        navigate(`/admin/${section.key}/${encodeURIComponent(savedId)}`, {
          replace: true,
          state: { saved: true },
        });
      } else {
        setLoaded(await loadRow(section, savedId));
      }
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : String(error) });
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!id) return;
    const name = String(values[section.labelField] ?? id);
    if (!window.confirm(`ลบ “${name}” ถาวร? ย้อนกลับไม่ได้`)) return;
    setSaving(true);
    try {
      check(await getAdminClient().from(section.table).delete().eq("id", id));
      navigate(`/admin/${section.key}`, { replace: true });
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : String(error) });
      setSaving(false);
    }
  }

  if (loadError) {
    return (
      <div className={styles.panel}>
        <p className={styles.error}>{loadError}</p>
        <Link to={`/admin/${section.key}`}>กลับไปที่รายการ</Link>
      </div>
    );
  }
  if (!loaded) return <p className={styles.muted}>กำลังโหลด…</p>;

  return (
    <form className={styles.form} onSubmit={save}>
      <div className={styles.formHeader}>
        <div>
          <Link to={`/admin/${section.key}`} className={styles.backLink}>
            ← {section.title}ทั้งหมด
          </Link>
          <h1 className={styles.heading}>
            {isNew ? `เพิ่ม${section.title}` : String(values[section.labelField] || id)}
          </h1>
          {!isNew ? (
            <p className={styles.muted}>
              รหัส {id}
              {loaded.original?.fetched_at ? ` · ดึงมาอัตโนมัติ ${String(loaded.original.fetched_at).slice(0, 16).replace("T", " ")}` : ""}
            </p>
          ) : section.idMode === "date" ? (
            <p className={styles.muted}>รหัสจะตั้งจากวันที่ให้อัตโนมัติตอนบันทึก</p>
          ) : null}
        </div>
      </div>

      <div className={styles.panel}>
        {section.fields.map((field) => (
          <FieldInput
            key={field.name}
            field={field}
            value={values[field.name]}
            values={values}
            disabled={field.newOnly === true && !isNew}
            releases={releases}
            onChange={(value) => setValue(field.name, value)}
          />
        ))}

        {section.memberJoin ? (
          <fieldset className={styles.field}>
            <legend className={styles.label}>สมาชิกที่เกี่ยวข้อง</legend>
            <div className={styles.checkGrid}>
              {members.map((member) => (
                <label key={member.id} className={styles.check}>
                  <input
                    type="checkbox"
                    checked={memberIds.includes(member.id)}
                    onChange={(event) =>
                      setMemberIds((current) =>
                        event.target.checked
                          ? [...current, member.id]
                          : current.filter((value) => value !== member.id),
                      )
                    }
                  />
                  {member.label}
                  {member.group === "former" ? <span className={styles.muted}> (อดีต)</span> : null}
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}
      </div>

      <div className={styles.actions}>
        <button type="submit" className={styles.primaryButton} disabled={saving}>
          {saving ? "กำลังบันทึก…" : "บันทึก"}
        </button>
        {!isNew ? (
          <button type="button" className={styles.dangerButton} onClick={remove} disabled={saving}>
            ลบ
          </button>
        ) : null}
        {message ? (
          <p className={message.kind === "error" ? styles.error : styles.success} role="status">
            {message.text}
          </p>
        ) : null}
      </div>
    </form>
  );
}

interface FieldInputProps {
  field: FieldConfig;
  value: FormValue | undefined;
  values: FormValues;
  disabled: boolean;
  releases: Option[];
  onChange: (value: FormValue) => void;
}

function FieldInput({ field, value, values, disabled, releases, onChange }: FieldInputProps) {
  const inputId = `field-${field.name}`;
  const text = typeof value === "string" ? value : "";
  const label = (
    <label htmlFor={inputId} className={styles.label}>
      {field.label}
      {field.required ? <span className={styles.required}> *</span> : null}
    </label>
  );
  const hint = field.hint ? <p className={styles.hint}>{field.hint}</p> : null;

  if (field.kind === "image") {
    return (
      <ImageField
        label={field.label}
        folder={field.folder ?? "uploads"}
        value={text}
        onChange={onChange}
      />
    );
  }

  if (field.kind === "checkbox") {
    return (
      <div className={styles.field}>
        <label className={styles.check}>
          <input
            id={inputId}
            type="checkbox"
            checked={value === true}
            onChange={(event) => onChange(event.target.checked)}
          />
          {field.label}
        </label>
      </div>
    );
  }

  let control;
  if (field.kind === "textarea" || field.kind === "lines") {
    control = (
      <textarea
        id={inputId}
        className={styles.textarea}
        rows={field.rows ?? 3}
        value={text}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  } else if (field.kind === "select" || field.kind === "release") {
    const options =
      field.kind === "release"
        ? [{ id: "", label: "— ไม่มี —" }, ...releases]
        : (field.options ?? []).map((option) => ({ id: option, label: option || "— ไม่ระบุ —" }));
    control = (
      <select
        id={inputId}
        className={styles.input}
        value={text}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    );
  } else {
    const listId = field.suggestions ? `${inputId}-list` : undefined;
    control = (
      <div className={styles.inlineActions}>
        <input
          id={inputId}
          className={styles.input}
          type={field.kind === "date" ? "date" : field.kind === "number" ? "number" : "text"}
          value={text}
          disabled={disabled}
          list={listId}
          onChange={(event) => onChange(event.target.value)}
        />
        {listId ? (
          <datalist id={listId}>
            {field.suggestions?.map((option) => <option key={option} value={option} />)}
          </datalist>
        ) : null}
        {field.kind === "slug" && field.slugSource ? (
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => onChange(slugify(String(values[field.slugSource as string] ?? "")))}
          >
            สร้างจากชื่อ
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div className={styles.field}>
      {label}
      {control}
      {hint}
    </div>
  );
}
