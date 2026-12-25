import styles from "./PageHeaderDecoration.module.css";

export type PageHeaderDecorationVariant =
  | "members"
  | "performances"
  | "news"
  | "history";

interface PageHeaderDecorationProps {
  /** Kept so existing pages keep compiling; every page now uses the same dots. */
  variant?: PageHeaderDecorationVariant;
  side?: "left" | "right" | "inline";
  className?: string;
}

const dotColors = [
  "var(--glow-pink)",
  "var(--glow-yellow)",
  "var(--glow-red)",
  "var(--glow-blue)",
  "var(--glow-green)",
] as const;

/** Glow ME decoration: a row of five flat dots, the Members page style. */
export function PageHeaderDecoration({
  side = "inline",
  className = "",
}: PageHeaderDecorationProps) {
  return (
    <span
      className={`${styles.dots} ${styles[side]} ${className}`.trim()}
      aria-hidden="true"
    >
      {dotColors.map((color) => (
        <i style={{ background: color }} key={color} />
      ))}
    </span>
  );
}
