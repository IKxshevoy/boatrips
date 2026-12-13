import type { Metadata } from "next";
import TourPage from "@/components/tour/TourPage";
import { tours } from "@/data/tours";
import { pageMetadata } from "@/lib/seo";
import { getTranslations } from "next-intl/server";

const SLUG = "ponta-da-piedade-caves-cruise" as const;

// title/description are localized in messages → "seo.piedade"
const meta = {
  keywords: [
    "Ponta da Piedade tour",
    "Ponta da Piedade caves",
    "Ponta da Piedade boat tour",
    "sea caves Lagos",
    "cave tour Lagos Portugal",
    "Algarve cave tour",
    "Lagos caves boat trip",
    "rock formations Lagos",
    "grotto tour Lagos",
    "Ponta da Piedade Lagos",
    "boat tour Lagos caves",
    "sea grotto Algarve",
    "coastal cave tour Portugal",
    "Lagos rock arch tour",
    "Algarve sea caves",
  ],
} as const;

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "seo.piedade" });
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
