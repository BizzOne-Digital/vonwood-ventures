import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connectDB, isDbConfigured } from "./mongodb";
import { TAGS } from "./cache";
import { DEFAULT_PAGES, DEFAULT_SERVICES, DEFAULT_SETTINGS } from "./defaults";
import type { PageSlug } from "./content-spec";
import type { Division, PageContentMap, ServiceItem, SiteSettingsData, TestimonialItem } from "./content-types";
import { PageContent, type PageContentDoc } from "@/models/PageContent";
import { SiteSettings, type SiteSettingsDoc } from "@/models/SiteSettings";
import { Service } from "@/models/Service";
import { Testimonial } from "@/models/Testimonial";
import { toPlain } from "./utils";

/* ---------- mapping between DB documents and editor shapes ---------- */
export function pageDocToContent<S extends PageSlug>(slug: S, doc: Partial<PageContentDoc> | null): PageContentMap[S] {
  const fallback = DEFAULT_PAGES[slug] as unknown as Record<string, unknown>;
  if (!doc) return DEFAULT_PAGES[slug];
  const merged: Record<string, unknown> = { ...fallback, ...(doc.sections ?? {}) };
  merged.hero = { ...(fallback.hero as object), ...(doc.hero ?? {}) };
  merged.seo = { ...(fallback.seo as object), ...(doc.seo ?? {}) };
  return merged as PageContentMap[S];
}

export function contentToPageDoc(content: Record<string, unknown>) {
  const { hero, seo, ...sections } = content;
  return { hero: hero ?? {}, seo: seo ?? { title: "", description: "" }, sections };
}

export function settingsDocToData(doc: Partial<SiteSettingsDoc> | null): SiteSettingsData {
  if (!doc) return DEFAULT_SETTINGS;
  const d = DEFAULT_SETTINGS;
  return {
    brand: {
      businessName: doc.businessName || d.brand.businessName,
      logo: doc.logo ?? "",
      favicon: doc.favicon ?? "",
      ogImage: doc.ogImage ?? d.brand.ogImage,
    },
    contact: {
      phone: doc.phone || d.contact.phone,
      email: doc.email || d.contact.email,
      serviceArea: doc.serviceArea || d.contact.serviceArea,
      appointmentAvailability: doc.appointmentAvailability || d.contact.appointmentAvailability,
    },
    socialLinks: { facebook: doc.socialLinks?.facebook ?? "", instagram: doc.socialLinks?.instagram ?? "" },
    globalCTA: { label: doc.globalCTA?.label || d.globalCTA.label, href: doc.globalCTA?.href || d.globalCTA.href },
    footer: {
      description: doc.footerContent?.description ?? d.footer.description,
      copyright: doc.footerContent?.copyright || d.footer.copyright,
    },
  };
}

export function settingsDataToDoc(s: SiteSettingsData) {
  return {
    businessName: s.brand.businessName,
    logo: s.brand.logo,
    favicon: s.brand.favicon,
    ogImage: s.brand.ogImage,
    phone: s.contact.phone,
    email: s.contact.email,
    serviceArea: s.contact.serviceArea,
    appointmentAvailability: s.contact.appointmentAvailability,
    socialLinks: s.socialLinks,
    globalCTA: s.globalCTA,
    footerContent: s.footer,
  };
}

function fallbackServices(): ServiceItem[] {
  return DEFAULT_SERVICES.map((s, i) => ({ ...s, _id: s.slug, image: "", isActive: true, displayOrder: i % 6 }));
}

/* ---------- cached public reads ---------- */
/** If the DB is missing or unreachable, serve approved defaults briefly instead of crashing. */
async function withFallback<T>(read: () => Promise<T>, fallback: () => T): Promise<T> {
  if (!isDbConfigured()) {
    cacheLife("minutes");
    return fallback();
  }
  try {
    await connectDB();
    return await read();
  } catch (err) {
    console.error("[content] database read failed, serving defaults:", (err as Error).message);
    cacheLife("minutes");
    return fallback();
  }
}

export async function getPage<S extends PageSlug>(slug: S): Promise<PageContentMap[S]> {
  "use cache";
  cacheTag(TAGS.page(slug));
  cacheLife("max");
  return withFallback(
    async () => {
      const doc = await PageContent.findOne({ slug }, { hero: 1, sections: 1, seo: 1 }).lean();
      return pageDocToContent(slug, toPlain(doc));
    },
    () => DEFAULT_PAGES[slug]
  );
}

export async function getSettings(): Promise<SiteSettingsData> {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("max");
  return withFallback(
    async () => settingsDocToData(toPlain(await SiteSettings.findOne({ key: "site" }, { data: 0 }).lean())),
    () => DEFAULT_SETTINGS
  );
}

export async function getActiveServices(division?: Division): Promise<ServiceItem[]> {
  "use cache";
  cacheTag(TAGS.services);
  cacheLife("max");
  return withFallback(
    async () => {
      const filter: Record<string, unknown> = { isActive: true };
      if (division) filter.division = division;
      const docs = await Service.find(filter, { title: 1, slug: 1, division: 1, description: 1, image: 1, icon: 1, isActive: 1, displayOrder: 1 })
        .sort({ displayOrder: 1, createdAt: 1 })
        .lean();
      return toPlain<ServiceItem[]>(docs);
    },
    () => fallbackServices().filter((s) => !division || s.division === division)
  );
}

export async function getPublishedTestimonials(): Promise<TestimonialItem[]> {
  "use cache";
  cacheTag(TAGS.testimonials);
  cacheLife("max");
  return withFallback(
    async () =>
      toPlain<TestimonialItem[]>(
        await Testimonial.find({ isPublished: true }, { customerName: 1, content: 1, serviceCategory: 1, image: 1, isPublished: 1, displayOrder: 1 })
          .sort({ displayOrder: 1, createdAt: -1 })
          .limit(24)
          .lean()
      ),
    () => []
  );
}

export async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
