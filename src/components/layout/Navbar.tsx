import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { socialLinks } from "../../data/site";
import { SocialIconLink } from "../ui/SocialIconLink";
import { ContentRail } from "./ContentRail";
import styles from "./Navbar.module.css";

const navItems = [
  { id: "home", label: "หน้าแรก", href: "/", enabled: true },
  { id: "news", label: "ข่าว", href: "/news", enabled: true },
  { id: "members", label: "สมาชิก", href: "/members", enabled: true },
  {
    id: "performances",
    label: "ผลงาน",
    href: "/performances",
    enabled: true,
  },
  { id: "history", label: "ประวัติวง", href: "/history", enabled: true },
] as const;

function GlowMark() {
  const rays = [
    ["15", "2", "15", "8", "var(--glow-yellow)"],
    ["24.2", "5.8", "20", "10", "var(--glow-orange)"],
    ["28", "15", "22", "15", "var(--glow-red)"],
    ["24.2", "24.2", "20", "20", "var(--glow-pink)"],
    ["15", "28", "15", "22", "var(--glow-blue)"],
    ["5.8", "24.2", "10", "20", "var(--glow-green)"],
    ["2", "15", "8", "15", "var(--glow-yellow)"],
    ["5.8", "5.8", "10", "10", "var(--glow-orange)"],
  ] as const;

  return (
    <svg
      className={styles.mark}
      viewBox="0 0 30 30"
      aria-hidden="true"
      focusable="false"
    >
      <g strokeWidth="3" strokeLinecap="round">
        {rays.map(([x1, y1, x2, y2, stroke]) => (
          <line
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={stroke}
            key={`${x1}-${y1}`}
          />
        ))}
      </g>
      <circle cx="15" cy="15" r="4" fill="var(--color-ink)" />
    </svg>
  );
}

export type ActiveRoute = "home" | "members" | "performances" | "news" | "history";

interface NavbarProps {
  activeRoute?: ActiveRoute;
  mobileHome?: boolean;
}

export function Navbar({
  activeRoute = "home",
  mobileHome = false,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header
      className={`${styles.navbar} ${mobileHome ? styles.mobileHome : ""} ${
        mobileMenuOpen ? styles.mobileMenuOpen : ""
      }`.trim()}
    >
      <ContentRail className={styles.inner}>
        <Link
          className={styles.brand}
          to="/"
          aria-label="fromis_9 Thailand home"
          onClick={() => setMobileMenuOpen(false)}
        >
          <GlowMark />
          <span className={styles.wordmark}>
            fromis_9 <strong>Thailand</strong>
          </span>
          <span className={styles.descriptor}>THAI FAN COMMUNITY</span>
          <span className={styles.mobileDescriptor}>FAN CLUB</span>
        </Link>

        <nav
          className={styles.navigation}
          id="primary-navigation"
          aria-label="Primary navigation"
        >
          <ul>
            {navItems.map((item) => (
              <li key={item.label}>
                {item.enabled ? (
                  <NavLink
                    className={item.id === activeRoute ? styles.active : undefined}
                    to={item.href}
                    aria-current={item.id === activeRoute ? "page" : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.label}
                  </NavLink>
                ) : (
                  <span aria-disabled="true">{item.label}</span>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.socials} aria-label="โซเชียลของวง">
          {socialLinks.map((item) => (
            <SocialIconLink
              platform={item.id}
              href={item.href}
              label={item.label}
              variant="header"
              key={item.id}
            />
          ))}
        </div>

        <button
          className={styles.mobileMenuButton}
          type="button"
          aria-label={mobileMenuOpen ? "ปิดเมนู" : "เปิดเมนู"}
          aria-controls="primary-navigation"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((isOpen) => !isOpen)}
        >
          <span aria-hidden="true" />
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>
      </ContentRail>
    </header>
  );
}
