import styles from "./RainbowVitaminStrip.module.css";

interface RainbowVitaminStripProps {
  mobileHome?: boolean;
}

export function RainbowVitaminStrip({
  mobileHome = false,
}: RainbowVitaminStripProps) {
  return (
    <div
      className={`${styles.strip} ${mobileHome ? styles.mobileHome : ""}`.trim()}
      aria-hidden="true"
    />
  );
}

