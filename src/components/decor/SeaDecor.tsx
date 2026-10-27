import styles from "./decor.module.scss";

// Line-art sea motifs (24px grid, stroke-based).
const shapes = {
  gull: "M2 13c3-4 7-5 10-1 3-4 7-3 10 1M8 18c2-2.5 4-3 6-.5 2-2.5 4-2 6 .5",
  anchor: "M12 22V8M5 12H2a10 10 0 0 0 20 0h-3M12 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  compass:
    "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM16.2 7.8l-2.1 6.3-6.3 2.1 2.1-6.3z",
  sail: "M22 18H2a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4zM21 14 10 2 3 14h18zM10 2v16",
  fish: "M6.5 12c.9-3.5 4.9-6 8.5-6s6 2.5 7 6c-1 3.5-3.4 6-7 6s-7.6-2.5-8.5-6zM18 12v.5M7 10.7C7 8 5.6 6 2.7 5.5c-1 1.5-1 5 .2 6.5-1.2 1.5-1.2 5-.2 6.5C5.6 18 7 16 7 13.3",
  shell:
    "M12 21c-5 0-9-4-9-9a9 9 0 0 1 18 0c0 5-4 9-9 9zM12 21V5M12 21 6 7M12 21l6-14M12 21 3.5 10M12 21l8.5-11",
  waves:
    "M2 7c2-1.5 3.5-1.5 5 0s3 1.5 5 0 3.5-1.5 5 0 3 1.5 5 0M2 12c2-1.5 3.5-1.5 5 0s3 1.5 5 0 3.5-1.5 5 0 3 1.5 5 0M2 17c2-1.5 3.5-1.5 5 0s3 1.5 5 0 3.5-1.5 5 0 3 1.5 5 0",
  star: "M12 3l2.6 6 6.4.6-4.9 4.2 1.5 6.2L12 16.8 6.4 20l1.5-6.2L3 9.6 9.4 9z",
} as const;

type Shape = keyof typeof shapes;

interface Item {
  shape: Shape;
  size: number;
  pos: React.CSSProperties;
  tone?: "ocean" | "accent" | "light";
  delay?: number;
  hideMobile?: boolean;
}

const presets: Record<string, Item[]> = {
  a: [
    { shape: "gull", size: 60, pos: { top: "7%", right: "2%" } },
    { shape: "gull", size: 36, pos: { top: "14%", right: "7%" }, delay: 1.5, hideMobile: true },
    { shape: "compass", size: 78, pos: { bottom: "8%", left: "1.5%" }, tone: "accent", delay: 2, hideMobile: true },
    { shape: "waves", size: 60, pos: { top: "46%", left: "1%" }, delay: 3, hideMobile: true },
  ],
  b: [
    { shape: "anchor", size: 72, pos: { top: "42%", left: "1%" }, delay: 0.5, hideMobile: true },
    { shape: "shell", size: 52, pos: { bottom: "8%", right: "1.5%" }, tone: "accent", delay: 1 },
    { shape: "star", size: 34, pos: { top: "10%", right: "3%" }, tone: "accent", delay: 2.5, hideMobile: true },
  ],
  c: [
    { shape: "sail", size: 80, pos: { top: "8%", right: "2%" } },
    { shape: "fish", size: 52, pos: { bottom: "12%", left: "1.5%" }, tone: "accent", delay: 2, hideMobile: true },
    { shape: "gull", size: 38, pos: { top: "38%", left: "1%" }, delay: 1, hideMobile: true },
  ],
  dark: [
    { shape: "compass", size: 104, pos: { top: "6%", right: "2%" }, tone: "light" },
    { shape: "gull", size: 56, pos: { bottom: "10%", left: "1.5%" }, tone: "light", delay: 1.5, hideMobile: true },
    { shape: "waves", size: 70, pos: { top: "42%", left: "1%" }, tone: "light", delay: 3, hideMobile: true },
  ],
};

/** Decorative floating motifs. Parent must be `position: relative`. */
const SeaDecor = ({ preset = "a" }: { preset?: keyof typeof presets }) => (
  <div className={styles.decor} aria-hidden="true">
    {presets[preset].map((it, i) => (
      <svg
        key={i}
        viewBox="0 0 24 24"
        width={it.size}
        height={it.size}
        className={`${styles.item} ${styles[it.tone ?? "ocean"]} ${
          it.hideMobile ? styles.hideMobile : ""
        }`}
        style={{ ...it.pos, animationDelay: `${-(it.delay ?? 0) * 2}s` }}
      >
        <path d={shapes[it.shape]} />
      </svg>
    ))}
  </div>
);

export default SeaDecor;
