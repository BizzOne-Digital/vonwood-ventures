import type { PageSlug } from "./content-spec";

export const TAGS = {
  settings: "site-settings",
  services: "services",
  testimonials: "testimonials",
  page: (slug: PageSlug) => `page-${slug}`,
} as const;
