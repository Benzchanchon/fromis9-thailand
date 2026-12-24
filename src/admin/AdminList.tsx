import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { check, getAdminClient } from "./adminClient";
import type { SectionConfig } from "./config";
import type { Row } from "./formValues";
import styles from "./admin.module.css";

export function AdminList({ section }: { section: SectionConfig }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  useEffect(() => {
    let cancelled = false;
    setRows(null);
    setError(null);
    setSearch("");
    setStatus("all");
    const columns = new Set(["id", section.labelField, ...section.listColumns.map((c) => c.name)]);
    if (section.statusOptions) columns.add("status");
    let query = getAdminClient().from(section.table).select([...columns].join(", "));
    for (const order of section.orderBy) {
      query = query.order(order.column, { ascending: order.ascending });
    }
    query.then(
      (result) => {
        if (cancelled) return;
        try {
          setRows(check(result) as unknown as Row[]);
        } catch (loadError) {
          setError(loadError instanceof Error ? loadError.message : String(loadError));
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [section]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (rows ?? []).filter((row) => {
      if (status !== "all" && row.status !== status) return false;
      if (!term) return true;
      return [row.id, row[section.labelField]].some((value) =>
        String(value ?? "").toLowerCase().includes(term),
      );
    });
  }, [rows, search, status, section]);

  const statusLabel = (value: unknown) =>
    section.statusOptions?.find((option) => option.value === value)?.label ?? String(value ?? "");

  return (
    <div>
      <div className={styles.formHeader}>
        <h1 className={styles.heading}>{section.title}</h1>
        <Link to={`/admin/${section.key}/new`} className={styles.primaryButton}>
          + เพิ่ม{section.title}
        </Link>
      </div>

      <div className={styles.toolbar}>
        <input
          className={styles.input}
          type="search"
          placeholder="ค้นหาจากชื่อหรือรหัส"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {section.statusOptions ? (
          <div className={styles.pills}>
            {[{ value: "all", label: "ทั้งหมด" }, ...section.statusOptions].map((option) => (
              <button
                key={option.value}
                type="button"
                className={option.value === status ? styles.pillActive : styles.pill}
                onClick={() => setStatus(option.value)}
              >
                {option.label}
                {rows && option.value !== "all"
                  ? ` (${rows.filter((row) => row.status === option.value).length})`
                  : ""}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {error ? <p className={styles.error}>{error}</p> : null}
      {!rows && !error ? <p className={styles.muted}>กำลังโหลด…</p> : null}
      {rows && visible.length === 0 ? <p className={styles.muted}>ไม่มีรายการ</p> : null}

      {visible.length > 0 ? (
        <ul className={styles.list}>
          {visible.map((row) => (
            <li key={String(row.id)}>
              <Link to={`/admin/${section.key}/${encodeURIComponent(String(row.id))}`} className={styles.listItem}>
                <span className={styles.listTitle}>{String(row[section.labelField] ?? row.id)}</span>
                <span className={styles.listMeta}>
                  {section.listColumns.map((column) => String(row[column.name] ?? "—")).join(" · ")}
                </span>
                {section.statusOptions ? (
                  <span className={row.status === "published" ? styles.badgeLive : styles.badge}>
                    {statusLabel(row.status)}
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
