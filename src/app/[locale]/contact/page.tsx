import type { Metadata } from "next";
import ContactClient from "./ContactClient";
import { pageMetadata } from "@/lib/seo";
import { getTranslations } from "next-intl/server";

// title/description are localized in messages → "seo.contact"
const meta = {
  keywords: [
    "contact Boatrips",
    "book boat tour Lagos",
    "private charter Lagos",
    "boat tour inquiry Lagos",
    "Lagos boat tour booking",
    "custom boat tour Algarve",
  ],
} as const;

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "seo.contact" });
  return pageMetadata({
    locale,
    path: "/contact",
    title: t("title"),
    description: t("description"),
    keywords: [...meta.keywords],
    ogTitle: t("og_title"),
    ogDescription: t("og_description"),
    image: "/main.webp",
    imageAlt: t("og_title"),
  });
}

export default function Page() {
  return <ContactClient />;
}
