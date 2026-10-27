"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import styles from "./decor.module.scss";

const VARIANTS = ["wave", "photo", "ghost"] as const;
type Variant = (typeof VARIANTS)[number];
const KEY = "heading-variant";

/**
 * Applies the section-title style chosen via `?h=wave|photo|ghost`
 * (remembered per browser) and fills `data-ghost` for the ghost style.
 * The picker shows only in preview mode (`?h=` present or `?preview`).
 */
const HeadingStyle = () => {
  const pathname = usePathname();
  const [variant, setVariant] = useState<Variant | null>(null);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("h") as Variant | null;
    let stored: Variant | null = null;
    try {
      stored = localStorage.getItem(KEY) as Variant | null;
    } catch {}
    const v = fromUrl && VARIANTS.includes(fromUrl) ? fromUrl : stored;
    if (v && VARIANTS.includes(v)) setVariant(v);
    if (fromUrl || params.has("preview")) setPreview(true);
  }, []);

  useEffect(() => {
    if (!variant) return;
    document.documentElement.dataset.heading = variant;
    try {
      localStorage.setItem(KEY, variant);
    } catch {}
  }, [variant]);

  // ghost style needs the title text in an attribute; refresh on navigation
  useEffect(() => {
    document.querySelectorAll<HTMLElement>(".section-title").forEach((el) => {
      el.dataset.ghost = el.textContent?.replace(/[?.!:]+$/, "").trim() ?? "";
    });
  }, [pathname]);

  if (!preview) return null;

  return (
    <div className={styles.picker} role="group" aria-label="Heading style">
      <span>Headings</span>
      {VARIANTS.map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={(variant ?? "wave") === v}
          onClick={() => setVariant(v)}
        >
          {v}
        </button>
      ))}
    </div>
  );
};

export default HeadingStyle;
