import type { Metadata } from "next";
import TourPage from "@/components/tour/TourPage";
import { tours } from "@/data/tours";
import { pageMetadata } from "@/lib/seo";
import { getTranslations } from "next-intl/server";

const SLUG = "sunset-cruise" as const;

// title/description are localized in messages → "seo.sunset"
const meta = {
  keywords: [
    "sunset cruise Lagos",
    "sunset boat tour Lagos",
    "sunset cruise Algarve",
    "sunset tour Portugal",
    "romantic sunset cruise Lagos",
    "evening boat tour Lagos",
    "sunset sailing Lagos",
    "golden hour cruise Algarve",
    "Lagos sunset boat trip",
    "sunset boat tour Algarve",
    "sunset cruise Portugal",
    "sunset tour Lagos Portugal",
    "evening cruise Algarve",
    "sunset boat ride Lagos",
  ],
} as const;

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "seo.sunset" });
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
