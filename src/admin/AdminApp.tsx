import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Navigate, NavLink, Route, Routes, useParams } from "react-router-dom";
import { getAdminClient } from "./adminClient";
import { AdminForm } from "./AdminForm";
import { AdminList } from "./AdminList";
import { getSection, sections } from "./config";
import { useAdminSession } from "./useAdminSession";
import styles from "./admin.module.css";

/** Keeps the admin area out of search engines while it is open. */
function useNoIndex() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Admin | fromis_9 Thailand";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.append(meta);
    return () => {
      meta.remove();
      document.title = previousTitle;
    };
  }, []);
}

export function AdminApp() {
  useNoIndex();
  const state = useAdminSession();

  if (state.status === "loading") {
    return <AdminShell><p className={styles.muted}>กำลังโหลด…</p></AdminShell>;
  }
  if (state.status === "error") {
    return <AdminShell><p className={styles.error}>{state.message}</p></AdminShell>;
  }
  if (state.status === "signedOut") {
    return <AdminShell><LoginForm /></AdminShell>;
  }
  const email = state.session.user.email ?? "";
  if (state.isAdmin === null) {
    return <AdminShell email={email}><p className={styles.muted}>กำลังตรวจสิทธิ์…</p></AdminShell>;
  }
  if (!state.isAdmin) {
    return (
      <AdminShell email={email}>
        <div className={styles.panel}>
          <h1 className={styles.heading}>บัญชีนี้ยังไม่มีสิทธิ์ admin</h1>
          <p>ล็อกอินอยู่ในชื่อ {email || state.session.user.id}</p>
          <p className={styles.muted}>เพิ่มบัญชีนี้ในตาราง admins ของ Supabase แล้วโหลดหน้านี้ใหม่</p>
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell email={email} nav>
      <Routes>
        <Route index element={<Navigate to="news" replace />} />
        <Route path=":section" element={<ListRoute />} />
        <Route path=":section/new" element={<FormRoute />} />
        <Route path=":section/:id" element={<FormRoute />} />
        <Route path="*" element={<Navigate to="/admin/news" replace />} />
      </Routes>
    </AdminShell>
  );
}

function ListRoute() {
  const section = getSection(useParams().section);
  if (!section) return <Navigate to="/admin/news" replace />;
  return <AdminList section={section} />;
}

function FormRoute() {
  const params = useParams();
  const section = getSection(params.section);
  if (!section) return <Navigate to="/admin/news" replace />;
  return <AdminForm key={`${section.key}/${params.id ?? "new"}`} section={section} id={params.id} />;
}

interface AdminShellProps {
  email?: string;
  nav?: boolean;
  children: ReactNode;
}

function AdminShell({ email, nav = false, children }: AdminShellProps) {
  return (
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <a href="/" className={styles.brand}>
          fromis_9 Thailand <span className={styles.muted}>admin</span>
        </a>
        {nav ? (
          <nav className={styles.nav}>
            {sections.map((section) => (
              <NavLink
                key={section.key}
                to={`/admin/${section.key}`}
                className={({ isActive }) => (isActive ? styles.navActive : styles.navLink)}
              >
                {section.title}
              </NavLink>
            ))}
          </nav>
        ) : null}
        {email ? (
          <div className={styles.account}>
            <span className={styles.muted}>{email}</span>
            <button
              type="button"
              className={styles.linkButton}
              onClick={() => void getAdminClient().auth.signOut()}
            >
              ออกจากระบบ
            </button>
          </div>
        ) : null}
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const { error: signInError } = await getAdminClient().auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (signInError) setError("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
    setBusy(false);
  }

  return (
    <form className={`${styles.panel} ${styles.login}`} onSubmit={submit}>
      <h1 className={styles.heading}>เข้าสู่ระบบ admin</h1>
      <div className={styles.field}>
        <label htmlFor="admin-email" className={styles.label}>อีเมล</label>
        <input
          id="admin-email"
          className={styles.input}
          type="email"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="admin-password" className={styles.label}>รหัสผ่าน</label>
        <input
          id="admin-password"
          className={styles.input}
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </div>
      <button type="submit" className={styles.primaryButton} disabled={busy}>
        {busy ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบ"}
      </button>
      {error ? <p className={styles.error}>{error}</p> : null}
    </form>
  );
}
