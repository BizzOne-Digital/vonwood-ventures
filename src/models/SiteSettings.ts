import { Schema, model, models, type Model } from "mongoose";

/** Singleton document (key: "site"). Never stores SMTP or auth secrets. */
const SiteSettingsSchema = new Schema(
  {
    key: { type: String, default: "site", unique: true, immutable: true },
    businessName: { type: String, default: "" },
    logo: { type: String, default: "" },
    favicon: { type: String, default: "" },
    ogImage: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    serviceArea: { type: String, default: "" },
    appointmentAvailability: { type: String, default: "" },
    socialLinks: { facebook: { type: String, default: "" }, instagram: { type: String, default: "" } },
    globalCTA: { label: { type: String, default: "" }, href: { type: String, default: "" } },
    footerContent: { description: { type: String, default: "" }, copyright: { type: String, default: "" } },
  },
  { timestamps: true, minimize: false }
);

export type SiteSettingsDoc = {
  key: string;
  businessName: string;
  logo: string;
  favicon: string;
  ogImage: string;
  phone: string;
  email: string;
  serviceArea: string;
  appointmentAvailability: string;
  socialLinks: { facebook: string; instagram: string };
  globalCTA: { label: string; href: string };
  footerContent: { description: string; copyright: string };
  updatedAt: Date;
};
export const SiteSettings: Model<SiteSettingsDoc> =
  models.SiteSettings ?? model<SiteSettingsDoc>("SiteSettings", SiteSettingsSchema);
