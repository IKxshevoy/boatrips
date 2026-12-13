import type { Metadata } from "next";
import ToursClient from "./ToursClient";
import { pageMetadata } from "@/lib/seo";
import { getTranslations } from "next-intl/server";

// title/description are localized in messages → "seo.tours"
const meta = {
  keywords: [
    "boat tours Lagos Portugal",
    "all tours Lagos",
    "Lagos boat trips",
    "Algarve tours",
    "boat tours Algarve",
    "Lagos tours list",
    "sea tours Lagos",
    "boat excursions Lagos",
    "Lagos tour packages",
    "Algarve boat excursions",
    "best boat tours Lagos",
    "ocean tours Lagos Portugal",
  ],
} as const;

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "seo.tours" });
  return pageMetadata({
    locale,
    path: "/tours",
    title: t("title"),
    description: t("description"),
    keywords: [...meta.keywords],
    ogTitle: t("og_title"),
    ogDescription: t("og_description"),
    image: "/classic/19.webp",
    imageAlt: t("og_title"),
  });
}

export default function Page() {
  return <ToursClient />;
}
