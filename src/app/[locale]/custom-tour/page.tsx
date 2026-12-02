import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n";
import { JsonLd, localizedUrl, pageMetadata } from "@/lib/seo";
import { vessels, ideas, heroSlides, MAX_CAPACITY } from "@/data/customTour";
import { SITE_URL, WHATSAPP_URL } from "@/data/tours";
import SeaDecor from "@/components/decor/SeaDecor";
import Builder from "./Builder";
import s from "./page.module.scss";

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "custom_tour.meta" });
  return pageMetadata({
    locale,
    path: "/custom-tour",
    title: t("title"),
    description: t("description"),
    keywords: [
      "custom boat tour Lagos",
      "private boat charter Lagos",
      "tailor-made boat trip Algarve",
      "private yacht charter Algarve",
      "private catamaran Lagos",
      "boat proposal Lagos",
      "boat party Lagos",
      "sea expedition Algarve",
      "Sagres boat trip",
      "corporate boat event Algarve",
    ],
    image: "/yacht/7.webp",
    imageAlt: t("title"),
  });
}

const IDEA_IMAGES: Record<(typeof ideas)[number], string> = {
  sagres: "/catamaran/7.webp",
  proposal: "/sunset/5.webp",
  party: "/catamaran/8.webp",
  dawn: "/yacht/sunset/8.webp",
};

/** schema.org: the custom charter as a Service + breadcrumbs */
type Translate = (key: string, values?: Record<string, number>) => string;

const structuredData = (locale: string, t: Translate, ui: Translate) => {
  const url = localizedUrl(locale, "/custom-tour");
  return [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: t("meta.title"),
      description: t("meta.description"),
      serviceType: "Private custom boat charter",
      url,
      image: heroSlides.map((p) => `${SITE_URL}${p}`),
      provider: { "@id": `${SITE_URL}/#organization` },
      areaServed: { "@type": "Place", name: "Algarve, Portugal" },
      availableLanguage: ["en", "pt", "es", "fr"],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: t("hero.stat_vessels"),
        itemListElement: vessels.map((v) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: t(`vessels.${v.id}.name`),
            description: `${t(`vessels.${v.id}.desc`)} ${t("capacity", { max: v.capacity })}.`,
          },
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { name: ui("home"), item: localizedUrl(locale) },
        { name: t("crumb"), item: url },
      ].map((it, i) => ({ "@type": "ListItem", position: i + 1, ...it })),
    },
  ];
};

export default async function CustomTourPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = await getTranslations({ locale, namespace: "custom_tour" });
  const ui = await getTranslations({ locale, namespace: "tour_ui" });

  return (
    <div className={s.page}>
      <JsonLd data={structuredData(locale, t as unknown as Translate, ui as unknown as Translate)} />

      {/* ================= HERO ================= */}
      <section className={s.hero} aria-labelledby="ct-title">
        <div className={s.heroSlides} aria-hidden="true">
          {heroSlides.map((src, i) => (
            <Image
              key={src}
              src={src}
              alt=""
              fill
              priority={i === 0}
              sizes="100vw"
              quality={70}
              className={s.heroImg}
              style={{ "--i": i } as React.CSSProperties}
            />
          ))}
        </div>
        <div className={`container ${s.heroInner}`}>
          <nav aria-label="Breadcrumb" className={s.crumbs}>
            <Link href="/">{ui("home")}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{t("crumb")}</span>
          </nav>

          <p className={s.kicker}>{t("hero.kicker")}</p>
          <h1 id="ct-title" className={s.h1}>
            {t("hero.title_lead")} <em>{t("hero.title_accent")}</em>
          </h1>
          <p className={s.lead}>{t("hero.lead")}</p>

          <div className={s.heroCtas}>
            <a href="#builder" className={s.ctaPrimary}>
              {t("hero.cta")}
              <span aria-hidden="true">↓</span>
            </a>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={s.ctaGhost}>
              {t("hero.cta_chat")}
            </a>
          </div>

          <ul className={s.heroStats}>
            <li>
              <strong>{vessels.length}</strong>
              <span>{t("hero.stat_vessels")}</span>
            </li>
            <li>
              <strong>{MAX_CAPACITY}</strong>
              <span>{t("hero.stat_guests")}</span>
            </li>
            <li>
              <strong>∞</strong>
              <span>{t("hero.stat_routes")}</span>
            </li>
          </ul>
        </div>

        {/* compass rose that slowly turns */}
        <svg className={s.compass} viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="92" />
          <circle cx="100" cy="100" r="74" strokeDasharray="2 6" />
          <path d="M100 8 112 100 100 192 88 100Z" />
          <path d="M8 100 100 88 192 100 100 112Z" />
          <path className={s.compassN} d="M100 8 112 100H88Z" />
          <text x="100" y="40" textAnchor="middle">N</text>
        </svg>
      </section>

      {/* ================= NO LIMITS ================= */}
      <section className={`${s.manifesto} has-decor`} aria-labelledby="ct-manifesto">
        <SeaDecor preset="dark" />
        <div className="container">
          <div className={s.manifestoHead}>
            <p className={s.eyebrow}>{t("manifesto.eyebrow")}</p>
            <h2 id="ct-manifesto" className="section-title section-title--light" data-ghost={t("manifesto.ghost")}>
              {t("manifesto.title")}
            </h2>
            <p>{t("manifesto.text")}</p>
          </div>

          <ul className={s.ideas}>
            {ideas.map((id, i) => (
              <li key={id} className={s.idea} style={{ "--i": i } as React.CSSProperties}>
                <Image
                  src={IDEA_IMAGES[id]}
                  alt=""
                  fill
                  // portrait cards crop landscape photos, so the needed width is
                  // card height × 16/9, not the card width
                  sizes="(min-width: 1024px) 760px, (min-width: 480px) 640px, 100vw"
                  quality={85}
                />
                <div>
                  <span>{t(`ideas.${id}.tag`)}</span>
                  <strong>{t(`ideas.${id}.title`)}</strong>
                  <p>{t(`ideas.${id}.text`)}</p>
                </div>
              </li>
            ))}
          </ul>

          <p className={s.limit}>
            <span aria-hidden="true">⚓</span>
            {t("manifesto.limit")}
          </p>
        </div>
      </section>

      {/* ================= BUILDER ================= */}
      <section id="builder" className={`${s.builderSection} ripple-bg`} aria-labelledby="ct-builder">
        <div className="container">
          <div className={s.sectionHead}>
            <p className={s.eyebrowDark}>{t("builder.eyebrow")}</p>
            <h2 id="ct-builder" className={`${s.h2} section-title`} data-ghost={t("builder.ghost")}>
              {t("builder.title")}
            </h2>
            <p>{t("builder.text")}</p>
          </div>
          <Builder />
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section className={s.how} aria-labelledby="ct-how">
        <div className="container">
          <h2 id="ct-how" className={`${s.h2} section-title`} data-ghost="1 · 2 · 3">
            {t("how.title")}
          </h2>
          <ol className={s.howList}>
            {(["one", "two", "three"] as const).map((k, i) => (
              <li key={k}>
                <span className={s.howNum}>{i + 1}</span>
                <strong>{t(`how.${k}.title`)}</strong>
                <p>{t(`how.${k}.text`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
