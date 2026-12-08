import type { MetadataRoute } from "next";
import { PAGE_META, PAGE_SLUGS } from "@/lib/content-spec";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGE_SLUGS.map((slug) => ({
    url: `${SITE_URL}${PAGE_META[slug].path === "/" ? "" : PAGE_META[slug].path}`,
    changeFrequency: "monthly",
    priority: slug === "home" ? 1 : slug === "contact" ? 0.9 : 0.8,
  }));
}
