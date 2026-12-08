import "server-only";
import { connectDB } from "./mongodb";
import { collectImageUrls } from "./content-spec";
import { PageContent } from "@/models/PageContent";
import { Service } from "@/models/Service";
import { Testimonial } from "@/models/Testimonial";
import { SiteSettings } from "@/models/SiteSettings";
import { StoredUpload } from "@/models/StoredUpload";

async function referencedUrls() {
  await connectDB();
  const [pages, services, testimonials, settings] = await Promise.all([
    PageContent.find({}, { hero: 1, sections: 1 }).lean(),
    Service.find({}, { image: 1 }).lean(),
    Testimonial.find({}, { image: 1 }).lean(),
    SiteSettings.findOne({ key: "site" }, { logo: 1, favicon: 1, ogImage: 1 }).lean(),
  ]);
  return collectImageUrls([pages, services, testimonials, settings]);
}

function parse(url: string) {
  const m = /^\/api\/uploads\/([a-z]+)\/([a-z0-9-]+\.(?:jpg|png|webp|gif))$/.exec(url);
  return m ? { folder: m[1], filename: m[2] } : null;
}

/**
 * Called only AFTER new content has been saved. Deletes previous images
 * that are no longer referenced anywhere, plus stale orphan uploads
 * (uploaded more than 24h ago but never saved into content).
 */
export async function cleanupUploads(previous: Iterable<string>) {
  try {
    const refs = await referencedUrls();
    const removable = [...previous].filter((u) => !refs.has(u)).map(parse).filter(Boolean) as { folder: string; filename: string }[];
    for (const r of removable) await StoredUpload.deleteOne(r);

    const cutoff = new Date(Date.now() - 24 * 3600 * 1000);
    const old = await StoredUpload.find({ createdAt: { $lt: cutoff } }, { folder: 1, filename: 1 }).lean();
    for (const o of old) {
      if (!refs.has(`/api/uploads/${o.folder}/${o.filename}`)) await StoredUpload.deleteOne({ _id: o._id });
    }
  } catch (err) {
    console.error("[uploads] cleanup failed:", (err as Error).message);
  }
}
