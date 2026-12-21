import { z } from "zod";
import { ICON_NAMES } from "./icons";

/**
 * One source of truth for every editable page.
 * The same spec renders the admin editor and builds the Zod validator,
 * so the client can only ever save content the design system supports.
 */
export type Field =
  | { type: "text"; key: string; label: string; max?: number; help?: string; required?: boolean }
  | { type: "textarea"; key: string; label: string; max?: number; help?: string; rows?: number; required?: boolean }
  | { type: "link"; key: string; label: string; help?: string }
  | { type: "image"; key: string; label: string; help?: string; folder?: "pages" | "gallery" | "misc" }
  | { type: "icon"; key: string; label: string }
  | { type: "group"; key: string; label: string; help?: string; fields: Field[] }
  | { type: "list"; key: string; label: string; itemLabel: string; min?: number; max?: number; fields: Field[] };

export const PAGE_SLUGS = ["home", "about", "document-concierge", "residential-services", "contact"] as const;
export type PageSlug = (typeof PAGE_SLUGS)[number];

export const PAGE_META: Record<PageSlug, { label: string; path: string; tag: string }> = {
  home: { label: "Homepage", path: "/", tag: "page-home" },
  about: { label: "About Page", path: "/about", tag: "page-about" },
  "document-concierge": { label: "Document Concierge", path: "/document-concierge", tag: "page-document-concierge" },
  "residential-services": { label: "Residential Services", path: "/residential-services", tag: "page-residential-services" },
  contact: { label: "Contact Page", path: "/contact", tag: "page-contact" },
};

/* ---------- shared field helpers ---------- */
const t = (key: string, label: string, max = 160, help?: string): Field => ({ type: "text", key, label, max, help, required: true });
const ta = (key: string, label: string, max = 600, rows = 3, help?: string): Field => ({ type: "textarea", key, label, max, rows, help, required: true });
const img = (key: string, label: string, help?: string): Field => ({ type: "image", key, label, help, folder: "pages" });
const alt = (key = "imageAlt"): Field => ({ type: "text", key, label: "Image description (alt text)", max: 180, help: "Describe the photo for screen readers and search engines." });
const link = (key: string, label: string): Field => ({
  type: "link",
  key,
  label,
  help: "A page path such as /contact#appointment, a section link such as #services, or a full https:// link.",
});
const seo: Field = {
  type: "group",
  key: "seo",
  label: "Search engine (SEO)",
  help: "Shown in Google results and when the page is shared.",
  fields: [t("title", "Page title", 70), ta("description", "Meta description", 170, 2)],
};
const cta = (withImage = false): Field => ({
  type: "group",
  key: "cta",
  label: "Final call to action",
  fields: [
    t("heading", "Heading", 90),
    ta("description", "Description", 240, 2),
    t("buttonLabel", "Button text", 40),
    link("href", "Button link"),
    ...(withImage ? [img("image", "Image", "Recommended 1600 × 800px."), alt()] : []),
  ],
});
const innerHero = (extra: Field[] = []): Field => ({
  type: "group",
  key: "hero",
  label: "Hero banner",
  fields: [
    t("heading", "Heading", 80),
    ta("description", "Description", 260, 2),
    img("image", "Hero image", "Recommended 2400 × 1000px. Landscape photos work best."),
    alt(),
    ...extra,
  ],
});

/* ---------- page specs ---------- */
export const PAGE_SPECS: Record<PageSlug, Field[]> = {
  home: [
    {
      type: "group",
      key: "hero",
      label: "Hero",
      fields: [
        t("eyebrow", "Small label above heading", 60),
        t("headingLead", "Heading (first part)", 90),
        t("headingHighlight", "Heading (highlighted part)", 60),
        ta("description", "Supporting text", 260, 2),
        t("primaryLabel", "Primary button text", 40),
        link("primaryHref", "Primary button link"),
        t("secondaryLabel", "Secondary button text", 40),
        link("secondaryHref", "Secondary button link"),
        img("image", "Desktop image", "Recommended 2400 × 1200px."),
        img("mobileImage", "Mobile image (optional)", "Recommended 1080 × 1600px. Leave empty to reuse the desktop image."),
        alt(),
        {
          type: "list",
          key: "trust",
          label: "Trust indicators",
          itemLabel: "Indicator",
          min: 0,
          max: 4,
          fields: [t("label", "Text", 50), { type: "icon", key: "icon", label: "Icon" }],
        },
      ],
    },
    {
      type: "group",
      key: "divisions",
      label: "Service division cards",
      fields: [
        t("eyebrow", "Small label", 60),
        t("heading", "Heading", 90),
        ta("description", "Description", 260, 2),
        {
          type: "list",
          key: "cards",
          label: "Division cards",
          itemLabel: "Card",
          min: 2,
          max: 2,
          fields: [
            t("title", "Title", 60),
            ta("description", "Description", 260, 3),
            { type: "icon", key: "icon", label: "Icon" },
            img("image", "Image", "Recommended 1200 × 1000px."),
            alt(),
            t("buttonLabel", "Button text", 30),
            link("href", "Button link"),
          ],
        },
      ],
    },
    {
      type: "group",
      key: "about",
      label: "About preview",
      fields: [
        t("eyebrow", "Small label", 60),
        t("heading", "Heading", 90),
        ta("body", "Text", 1500, 8, "Leave a blank line between paragraphs."),
        t("buttonLabel", "Button text", 30),
        link("href", "Button link"),
        img("image", "Image", "Portrait photo, recommended 1200 × 1500px. Use the founder headshot or an approved office photo."),
        alt(),
      ],
    },
    {
      type: "group",
      key: "howItWorks",
      label: "How It Works (used on every service page)",
      fields: [
        t("heading", "Heading", 60),
        t("subtitle", "Subtitle", 140),
        {
          type: "list",
          key: "steps",
          label: "Steps",
          itemLabel: "Step",
          min: 2,
          max: 4,
          fields: [t("title", "Title", 50), ta("description", "Description", 200, 2), { type: "icon", key: "icon", label: "Icon" }],
        },
      ],
    },
    {
      type: "group",
      key: "whyChoose",
      label: "Why Choose Us",
      fields: [
        t("eyebrow", "Small label", 60),
        t("heading", "Heading", 90),
        ta("description", "Description", 260, 2),
        {
          type: "list",
          key: "items",
          label: "Feature cards",
          itemLabel: "Feature",
          min: 0,
          max: 4,
          fields: [t("title", "Title", 60), ta("description", "Description", 220, 2), { type: "icon", key: "icon", label: "Icon" }],
        },
      ],
    },
    {
      type: "group",
      key: "testimonials",
      label: "Testimonials section",
      help: "The section only appears when at least one testimonial is published.",
      fields: [t("eyebrow", "Small label", 60), t("heading", "Heading", 90)],
    },
    cta(true),
    seo,
  ],
  about: [
    innerHero(),
    {
      type: "group",
      key: "founder",
      label: "Meet the founder",
      fields: [
        t("eyebrow", "Small label", 60),
        t("name", "Founder name", 80),
        t("role", "Founder title", 120),
        ta("body", "Biography", 2500, 10, "Leave a blank line between paragraphs."),
        img("image", "Founder headshot", "Recommended 1200 × 1500px portrait. Leave empty to show an elegant monogram."),
        alt(),
      ],
    },
    {
      type: "group",
      key: "mission",
      label: "Our mission",
      fields: [t("eyebrow", "Small label", 60), t("heading", "Heading", 90), ta("description", "Description", 700, 4)],
    },
    {
      type: "group",
      key: "commitment",
      label: "Our commitment",
      fields: [
        t("heading", "Heading", 80),
        {
          type: "list",
          key: "items",
          label: "Commitment cards",
          itemLabel: "Card",
          min: 0,
          max: 3,
          fields: [t("title", "Title", 60), ta("description", "Description", 220, 2), { type: "icon", key: "icon", label: "Icon" }],
        },
      ],
    },
    {
      type: "group",
      key: "divisions",
      label: "Service division previews",
      help: "The two cards themselves are edited on the Homepage editor so they stay consistent.",
      fields: [t("heading", "Heading", 90), ta("description", "Description", 260, 2)],
    },
    cta(),
    seo,
  ],
  "document-concierge": [
    innerHero([t("buttonLabel", "Button text", 40)]),
    {
      type: "group",
      key: "services",
      label: "Services section",
      help: "Individual services are managed under Manage Services.",
      fields: [t("eyebrow", "Small label", 60), t("heading", "Heading", 90), ta("description", "Description", 260, 2)],
    },
    {
      type: "group",
      key: "info",
      label: "Professional document support",
      fields: [
        t("heading", "Heading", 90),
        ta("body", "Text", 1200, 6, "Leave a blank line between paragraphs."),
        ta("notice", "Important notice", 500, 3),
      ],
    },
    {
      type: "group",
      key: "loanSigning",
      label: "Loan signing inquiries (title companies)",
      fields: [
        t("eyebrow", "Small label", 60),
        t("heading", "Heading", 90),
        ta("body", "Text", 900, 5, "Leave a blank line between paragraphs."),
        t("buttonLabel", "Button text", 40),
        link("href", "Button link"),
      ],
    },
    {
      type: "group",
      key: "apostille",
      label: "Apostille explanation",
      fields: [t("eyebrow", "Small label", 60), t("heading", "Heading", 90), ta("body", "Text", 1200, 6, "Leave a blank line between paragraphs.")],
    },
    cta(),
    seo,
  ],
  "residential-services": [
    innerHero([t("buttonLabel", "Button text", 40)]),
    {
      type: "group",
      key: "services",
      label: "Services section",
      help: "Individual services are managed under Manage Services.",
      fields: [t("eyebrow", "Small label", 60), t("heading", "Heading", 90), ta("description", "Description", 260, 2)],
    },
    {
      type: "group",
      key: "highlights",
      label: "Highlighted services",
      help: "Featured above the full service list. Use a service's URL identifier (for example rent-collection) to preselect it in the appointment form.",
      fields: [
        t("eyebrow", "Small label", 60),
        t("heading", "Heading", 90),
        ta("description", "Description", 260, 2),
        {
          type: "list",
          key: "items",
          label: "Highlighted services",
          itemLabel: "Highlight",
          min: 0,
          max: 3,
          fields: [
            t("title", "Title", 60),
            ta("description", "Description", 240, 2),
            { type: "icon", key: "icon", label: "Icon" },
            { type: "text", key: "serviceSlug", label: "Service URL identifier", max: 80, help: "Optional. Matches a service in Manage Services." },
          ],
        },
      ],
    },
    {
      type: "group",
      key: "support",
      label: "Rental property support",
      fields: [
        t("eyebrow", "Small label", 60),
        t("heading", "Heading", 90),
        ta("description", "Description", 900, 5, "Leave a blank line between paragraphs."),
        t("buttonLabel", "Button text", 40),
        img("image", "Image", "Recommended 1400 × 1000px."),
        alt(),
      ],
    },
    cta(),
    seo,
  ],
  contact: [
    innerHero(),
    {
      type: "group",
      key: "info",
      label: "Contact details panel",
      help: "Phone, email, service area and social links are shared site-wide (see Website Settings below).",
      fields: [t("heading", "Heading", 80), ta("description", "Supporting instructions", 400, 3)],
    },
    {
      type: "group",
      key: "form",
      label: "Appointment form",
      fields: [
        t("heading", "Form heading", 60),
        ta("intro", "Form introduction", 300, 2),
        t("buttonLabel", "Submit button text", 30),
        ta("notice", "Appointment notice", 400, 3),
        ta("privacy", "Privacy notice", 400, 3),
        ta("successMessage", "Success message", 400, 3),
      ],
    },
    seo,
  ],
};

/* ---------- settings spec ---------- */
export const SETTINGS_SPEC: Field[] = [
  {
    type: "group",
    key: "brand",
    label: "Brand",
    fields: [
      t("businessName", "Business name", 80),
      { type: "image", key: "logo", label: "Logo (optional)", folder: "misc", help: "Transparent PNG, about 600 × 300px. Leave empty to use the text logo." },
      { type: "image", key: "favicon", label: "Favicon (optional)", folder: "misc", help: "Square PNG, at least 192 × 192px." },
      { type: "image", key: "ogImage", label: "Social sharing image", folder: "misc", help: "1200 × 630px. Shown when pages are shared on Facebook and other platforms." },
    ],
  },
  {
    type: "group",
    key: "contact",
    label: "Contact details",
    fields: [
      t("phone", "Phone", 30),
      t("email", "Public email", 120),
      t("serviceArea", "Service area", 80),
      t("appointmentAvailability", "Appointment availability", 80),
    ],
  },
  {
    type: "group",
    key: "socialLinks",
    label: "Social media",
    fields: [link("facebook", "Facebook URL"), link("instagram", "Instagram URL")],
  },
  {
    type: "group",
    key: "globalCTA",
    label: "Header appointment button",
    fields: [t("label", "Button text", 40), link("href", "Button destination")],
  },
  {
    type: "group",
    key: "footer",
    label: "Footer",
    fields: [ta("description", "Short business description", 300, 3), t("copyright", "Copyright text", 120, "The current year is added automatically.")],
  },
];

/** The subset of settings the Contact page editor exposes. */
export const CONTACT_SETTINGS_SPEC: Field[] = SETTINGS_SPEC.filter((f) => f.key === "contact" || f.key === "socialLinks");

/* ---------- zod generation ---------- */
const imageUrl = z
  .string()
  .max(500)
  .refine(
    (v) =>
      v === "" ||
      /^\/api\/uploads\/(pages|gallery|products|misc)\/[a-z0-9-]+\.(jpg|png|webp|gif)$/.test(v) ||
      /^\/images\/site\/[a-z0-9-]+\.(webp|jpg|png)$/.test(v) ||
      /^https:\/\/images\.unsplash\.com\/[\w\-./?=&%]+$/.test(v),
    "Upload an image using the uploader."
  );

const linkValue = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^#[\w-]+$/.test(v) || /^\/(?!\/)[\w\-./?=&#%]*$/.test(v) || /^https:\/\/[^\s<>"']+$/.test(v) || /^(mailto|tel):[^\s<>"']+$/.test(v), "Use a path such as /contact or a full https:// link.");

function fieldSchema(field: Field): z.ZodType {
  switch (field.type) {
    case "text":
    case "textarea": {
      let s = z.string().trim().max(field.max ?? 500, `Keep this under ${field.max ?? 500} characters.`);
      if (field.required) s = s.min(1, "This field is required.");
      return s;
    }
    case "link":
      return linkValue;
    case "image":
      return imageUrl;
    case "icon":
      return z.enum(ICON_NAMES as [string, ...string[]]);
    case "group":
      return buildObjectSchema(field.fields);
    case "list":
      return z
        .array(buildObjectSchema(field.fields))
        .min(field.min ?? 0, `Add at least ${field.min ?? 0}.`)
        .max(field.max ?? 12, `No more than ${field.max ?? 12} items.`);
  }
}

export function buildObjectSchema(fields: Field[]) {
  const shape: Record<string, z.ZodType> = {};
  for (const f of fields) shape[f.key] = fieldSchema(f);
  return z.object(shape).strict();
}

export const pageSchemas = Object.fromEntries(PAGE_SLUGS.map((slug) => [slug, buildObjectSchema(PAGE_SPECS[slug])])) as Record<
  PageSlug,
  ReturnType<typeof buildObjectSchema>
>;
export const settingsSchema = buildObjectSchema(SETTINGS_SPEC);
export const contactSettingsSchema = buildObjectSchema(CONTACT_SETTINGS_SPEC);

/** Collect every image URL in a content value (used for upload cleanup). */
export function collectImageUrls(value: unknown, out = new Set<string>()): Set<string> {
  if (typeof value === "string") {
    if (value.startsWith("/api/uploads/")) out.add(value);
  } else if (Array.isArray(value)) value.forEach((v) => collectImageUrls(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => collectImageUrls(v, out));
  return out;
}
