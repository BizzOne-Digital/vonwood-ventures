import "server-only";
import type { Metadata } from "next";
import { getPage, getSettings } from "./content";
import { PAGE_META, type PageSlug } from "./content-spec";
import { safeImage } from "./image-utils";

export async function pageMetadata(slug: PageSlug): Promise<Metadata> {
  const [page, settings] = await Promise.all([getPage(slug), getSettings()]);
  const path = PAGE_META[slug].path;
  const og = safeImage(settings.brand.ogImage);
  return {
    title: slug === "home" ? { absolute: `${page.seo.title} | ${settings.brand.businessName}` } : page.seo.title,
    description: page.seo.description,
    alternates: { canonical: path },
    openGraph: {
      title: page.seo.title,
      description: page.seo.description,
      url: path,
      images: og ? [{ url: og, width: 1200, height: 630, alt: settings.brand.businessName }] : [],
    },
  };
}
