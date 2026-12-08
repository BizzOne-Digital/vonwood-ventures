import { Schema, model, models, type Model } from "mongoose";

/**
 * Page documents. hero/sections/seo are validated against the page spec
 * (src/lib/content-spec.ts) with Zod before every write.
 */
const PageContentSchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      enum: ["home", "about", "document-concierge", "residential-services", "contact"],
    },
    hero: { type: Schema.Types.Mixed, default: {} },
    sections: { type: Schema.Types.Mixed, default: {} },
    seo: {
      title: { type: String, default: "" },
      description: { type: String, default: "" },
    },
  },
  { timestamps: true, minimize: false }
);

export type PageContentDoc = {
  slug: string;
  hero: Record<string, unknown>;
  sections: Record<string, unknown>;
  seo: { title: string; description: string };
  createdAt: Date;
  updatedAt: Date;
};
export const PageContent: Model<PageContentDoc> =
  models.PageContent ?? model<PageContentDoc>("PageContent", PageContentSchema);
