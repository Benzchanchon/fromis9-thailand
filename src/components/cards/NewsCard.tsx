import type { NewsItem } from "../../types/content";
import { newsCategoryLabels } from "../../data/newsPresentation";
import { formatThaiDate } from "../../utils/news";
import { InlineArrowLink } from "../ui/InlineArrowLink";
import styles from "./NewsCard.module.css";

interface NewsCardProps {
  item: NewsItem;
  href?: string;
  presentation?: "default" | "home";
}

export function NewsCard({
  item,
  href,
  presentation = "default",
}: NewsCardProps) {
  return (
    <article
      className={`${styles.card} ${
        presentation === "home" ? styles.home : ""
      }`.trim()}
    >
      <img
        className={styles.image}
        src={item.image}
        alt={item.imageAlt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
      />
      <div className={styles.content}>
        <div className={styles.date}>
          <span>{newsCategoryLabels[item.category] ?? item.category} · </span>
          <time dateTime={item.date}>{formatThaiDate(item.date)}</time>
        </div>
        <h3>{item.title}</h3>
        <p>{item.summary}</p>
        <InlineArrowLink href={href}>อ่านต่อ</InlineArrowLink>
      </div>
    </article>
  );
}

