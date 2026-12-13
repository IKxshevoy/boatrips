import type { Metadata } from "next";
import TourPage from "@/components/tour/TourPage";
import { tours } from "@/data/tours";
import { pageMetadata } from "@/lib/seo";
import { getTranslations } from "next-intl/server";

const SLUG = "yacht-cruise" as const;

// title/description are localized in messages → "seo.yacht"
const meta = {
  keywords: [
    "yacht cruise Lagos",
    "yacht tour Lagos",
    "private yacht tour Lagos",
    "luxury yacht Algarve",
    "yacht tour Portugal",
    "sailing yacht Lagos",
    "private yacht rental Lagos",
    "yacht trip Lagos",
    "yacht sailing Algarve",
    "luxury yacht cruise Lagos Portugal",
    "sunset yacht cruise Lagos",
    "sunrise yacht Lagos",
    "golden hour yacht cruise",
    "private sailing tour Lagos",
    "yacht charter Lagos",
    "yacht charter Algarve",
    "boat sailing tour Lagos",
    "yacht cruise Portugal",
    "full day yacht tour Algarve",
  ],
} as const;

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "seo.yacht" });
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
