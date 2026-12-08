/**
 * Idempotent seed: inserts the five pages, twelve services, and site settings
 * ONLY when they do not already exist. Never overwrites client edits.
 *   npm run seed
 */
import "dotenv/config";
import mongoose from "mongoose";
import { DEFAULT_PAGES, DEFAULT_SERVICES, DEFAULT_SETTINGS } from "../src/lib/defaults";
import { PageContent } from "../src/models/PageContent";
import { Service } from "../src/models/Service";
import { SiteSettings } from "../src/models/SiteSettings";
import { AdminSession } from "../src/models/AdminSession";
import { AdminUser } from "../src/models/AdminUser";
import { StoredUpload } from "../src/models/StoredUpload";
import { UploadChunk } from "../src/models/UploadChunk";
import { RateLimit } from "../src/models/RateLimit";
import { Testimonial } from "../src/models/Testimonial";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set (add it to .env.local or .env).");
  await mongoose.connect(uri);

  // Ensure indexes (including TTL indexes) exist.
  for (const m of [PageContent, Service, SiteSettings, AdminSession, AdminUser, StoredUpload, UploadChunk, RateLimit, Testimonial]) {
    await (m as mongoose.Model<unknown>).syncIndexes();
  }

  let pages = 0;
  for (const [slug, content] of Object.entries(DEFAULT_PAGES)) {
    const { hero, seo, ...sections } = content as unknown as Record<string, unknown>;
    const r = await PageContent.updateOne({ slug }, { $setOnInsert: { slug, hero, seo, sections } }, { upsert: true });
    pages += r.upsertedCount;
  }

  let services = 0;
  const order: Record<string, number> = {};
  for (const s of DEFAULT_SERVICES) {
    order[s.division] = (order[s.division] ?? -1) + 1;
    const r = await Service.updateOne({ slug: s.slug }, { $setOnInsert: { ...s, image: "", isActive: true, displayOrder: order[s.division] } }, { upsert: true });
    services += r.upsertedCount;
  }

  const d = DEFAULT_SETTINGS;
  const st = await SiteSettings.updateOne(
    { key: "site" },
    {
      $setOnInsert: {
        key: "site",
        businessName: d.brand.businessName,
        logo: d.brand.logo,
        favicon: d.brand.favicon,
        ogImage: d.brand.ogImage,
        ...d.contact,
        socialLinks: d.socialLinks,
        globalCTA: d.globalCTA,
        footerContent: d.footer,
      },
    },
    { upsert: true }
  );

  console.log(`Seed complete. Inserted ${pages} page(s), ${services} service(s), ${st.upsertedCount} settings document. Existing content was left unchanged.`);
  await mongoose.disconnect();
}

main().catch(async (e) => {
  console.error("Seed failed:", e.message);
  await mongoose.disconnect();
  process.exit(1);
});
