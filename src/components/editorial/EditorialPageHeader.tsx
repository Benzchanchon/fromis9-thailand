import {
  PageHeaderDecoration,
  type PageHeaderDecorationVariant,
} from "./PageHeaderDecoration";
import styles from "./EditorialPageHeader.module.css";

interface EditorialPageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  headingId: string;
  decorationVariant?: PageHeaderDecorationVariant;
  headingLevel?: 1 | 2;
}

/** Glow ME page heading: rainbow-edged label, big italic title, five dots. */
export function EditorialPageHeader({
  eyebrow,
  title,
  subtitle,
  headingId,
  decorationVariant,
  headingLevel = 1,
}: EditorialPageHeaderProps) {
  const Heading = headingLevel === 1 ? "h1" : "h2";

  return (
    <div className={styles.header}>
      <div className={styles.copy}>
        <span className={styles.eyebrowFrame}>
          <span className={styles.eyebrow}>{eyebrow}</span>
        </span>
        <Heading id={headingId} className="glow-display">
          {title}
        </Heading>
        <p>{subtitle}</p>
      </div>
      <PageHeaderDecoration
        variant={decorationVariant}
        className={styles.dots}
      />
    </div>
  );
}
