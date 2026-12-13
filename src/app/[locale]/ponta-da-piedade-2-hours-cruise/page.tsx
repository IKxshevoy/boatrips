import type { Metadata } from "next";
import TourPage from "@/components/tour/TourPage";
import { tours } from "@/data/tours";
import { pageMetadata } from "@/lib/seo";
import { getTranslations } from "next-intl/server";

const SLUG = "ponta-da-piedade-2-hours-cruise" as const;

// title/description are localized in messages → "seo.piedade2h"
const meta = {
  keywords: [
    "Ponta da Piedade 2 hour cruise",
    "coastline cruise Lagos",
    "Lagos coastline tour",
    "2 hour boat tour Lagos",
    "Algarve coastline cruise",
    "Ponta da Piedade boat trip",
    "Lagos boat cruise 2 hours",
    "cliff tour Lagos Portugal",
    "coastline boat trip Algarve",
    "swimming tour Lagos",
    "boat tour Lagos Portugal",
    "scenic cruise Algarve",
    "Lagos scenic boat tour",
    "Algarve cliff boat tour",
  ],
} as const;

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "seo.piedade2h" });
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
