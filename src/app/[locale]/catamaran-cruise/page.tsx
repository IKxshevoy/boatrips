import type { Metadata } from "next";
import TourPage from "@/components/tour/TourPage";
import { tours } from "@/data/tours";
import { pageMetadata } from "@/lib/seo";
import { getTranslations } from "next-intl/server";

const SLUG = "catamaran-cruise" as const;

// title/description are localized in messages → "seo.catamaran"
const meta = {
  keywords: [
    "catamaran cruise Lagos",
    "catamaran tour Lagos",
    "catamaran tour Algarve",
    "sailing catamaran Lagos",
    "catamaran trip Portugal",
    "catamaran boat tour Lagos",
    "private catamaran Lagos",
    "catamaran rental Lagos",
    "catamaran sunset cruise Lagos",
    "catamaran sunrise cruise Lagos",
    "sailing tour Lagos",
    "sailing tour Algarve",
    "catamaran Lagos Portugal",
    "group catamaran tour Lagos",
    "catamaran cruise Algarve",
    "catamaran holiday Portugal",
    "best catamaran tours Lagos",
    "shared catamaran tour Lagos",
    "full day catamaran Algarve",
  ],
} as const;

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "seo.catamaran" });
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
