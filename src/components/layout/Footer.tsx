import { Link } from "react-router-dom";
import { footerContent, socialLinks } from "../../data/site";
import { SocialIconLink } from "../ui/SocialIconLink";
import { ContentRail } from "./ContentRail";
import styles from "./Footer.module.css";

const sitemap = [
  { label: "หน้าแรก", href: "/" },
  { label: "ข่าว", href: "/news" },
  { label: "สมาชิก", href: "/members" },
  { label: "ผลงาน", href: "/performances" },
  { label: "ประวัติวง", href: "/history" },
];

interface FooterProps {
  mobileHome?: boolean;
}

export function Footer({ mobileHome = false }: FooterProps) {
  return (
    <footer
      className={`${styles.footer} ${mobileHome ? styles.mobileHome : ""}`.trim()}
    >
      <ContentRail className={styles.inner}>
        <div className={styles.columns}>
          <div className={styles.brandColumn}>
            <div className={styles.wordmark}>
              fromis_9 <strong>Thailand</strong>
            </div>
            {footerContent.description ? (
              <p>{footerContent.description}</p>
            ) : null}
          </div>

          <div>
            <h2>เมนู</h2>
            <ul className={styles.linkList}>
              {sitemap.map((item) => (
                <li key={item.label}>
                  {item.href ? (
                    <Link to={item.href}>{item.label}</Link>
                  ) : (
                    <span aria-disabled="true">{item.label}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2>ติดตาม fromis_9</h2>
            <div className={styles.socials}>
              {socialLinks.map((item) => (
                <SocialIconLink
                  platform={item.id}
                  href={item.href}
                  label={item.label}
                  variant="footer"
                  key={item.id}
                />
              ))}
            </div>
          </div>
        </div>

        <div className={styles.legal}>
          <span>{footerContent.copyright}</span>
          <span>{footerContent.disclaimer}</span>
        </div>
      </ContentRail>
    </footer>
  );
}
