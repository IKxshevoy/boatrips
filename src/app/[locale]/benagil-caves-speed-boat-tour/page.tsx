import type { Metadata } from "next";
import TourPage from "@/components/tour/TourPage";
import { tours } from "@/data/tours";
import { pageMetadata } from "@/lib/seo";
import { getTranslations } from "next-intl/server";

const SLUG = "benagil-caves-speed-boat-tour" as const;

// title/description are localized in messages → "seo.benagil"
const meta = {
  keywords: [
    "Benagil cave tour",
    "Benagil cave Lagos",
    "Benagil cave boat tour",
    "Benagil speed boat",
    "Benagil cave Algarve",
    "Benagil grotto tour",
    "speed boat tour Lagos",
    "speed boat Algarve",
    "Benagil cave Portugal",
    "Algarve cave boat tour",
    "Benagil sea cave",
    "boat tour Benagil",
    "Lagos speed boat tour",
    "Benagil cave trip",
    "best Benagil cave tour",
  ],
} as const;

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "seo.benagil" });
  return pageMetadata({
    locale,
    path: `/${SLUG}`,
    title: t("title"),
    description: t("description"),
    keywords: [...meta.keywords],
    ogTitle: t("og_title"),
    ogDescription: t("og_description"),
    image: tours[SLUG].hero.image,
    imageAlt: t("og_title"),
  });
}

export default function Page() {
  return <TourPage slug={SLUG} />;
}
