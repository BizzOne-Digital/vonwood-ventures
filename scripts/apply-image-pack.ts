/**
 * Swaps the old Unsplash placeholders for the approved image pack in an EXISTING database.
 * Only fields still holding the exact old placeholder URL are changed; anything the client
 * uploaded or edited is left untouched. Safe to run more than once.
 *   npm run apply-images
 */
import "dotenv/config";
import mongoose from "mongoose";
import { DEFAULT_PAGES, IMG, LEGACY_FOUNDER_BIO, LEGACY_IMG } from "../src/lib/defaults";
import { PageContent } from "../src/models/PageContent";
import { SiteSettings } from "../src/models/SiteSettings";

const map = new Map<string, string>();
(Object.keys(LEGACY_IMG) as (keyof typeof LEGACY_IMG)[]).forEach((k) => map.set(LEGACY_IMG[k], IMG[k]));

function swap(value: unknown): { value: unknown; changed: number } {
  if (typeof value === "string") return map.has(value) ? { value: map.get(value)!, changed: 1 } : { value, changed: 0 };
  if (Array.isArray(value)) {
    let changed = 0;
    const out = value.map((v) => { const r = swap(v); changed += r.changed; return r.value; });
    return { value: out, changed };
  }
  if (value && typeof value === "object") {
    let changed = 0;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) { const r = swap(v); changed += r.changed; out[k] = r.value; }
    return { value: out, changed };
  }
  return { value, changed: 0 };
}

async function main() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set.");
  await mongoose.connect(process.env.MONGODB_URI);
  let total = 0;
  for (const doc of await PageContent.find({}).lean()) {
    const hero = swap(doc.hero);
    const sections = swap(doc.sections);
    if (hero.changed + sections.changed > 0) {
      await PageContent.updateOne({ _id: doc._id }, { $set: { hero: hero.value, sections: sections.value } });
      total += hero.changed + sections.changed;
      console.log(`Updated ${hero.changed + sections.changed} image(s) on page "${doc.slug}".`);
    }
  }
  // Founder headshot and approved bio: only fill an EMPTY headshot and replace the untouched placeholder bio.
  const about = await PageContent.findOne({ slug: "about" }).lean();
  const founder = (about?.sections as { founder?: { image?: string; body?: string } } | undefined)?.founder;
  if (about && founder) {
    const set: Record<string, string> = {};
    if (!founder.image) set["sections.founder.image"] = IMG.founder;
    if (founder.body === LEGACY_FOUNDER_BIO) set["sections.founder.body"] = DEFAULT_PAGES.about.founder.body;
    if (Object.keys(set).length) {
      await PageContent.updateOne({ _id: about._id }, { $set: set });
      total += Object.keys(set).length;
      console.log(`Updated founder ${Object.keys(set).map((k) => k.split(".").pop()).join(" and ")}.`);
    }
  }

  // Homepage "Get to Know Us": switch from the office photo to the founder headshot if still untouched.
  const home = await PageContent.findOne({ slug: "home" }).lean();
  const homeAbout = (home?.sections as { about?: { image?: string } } | undefined)?.about;
  if (home && homeAbout && (homeAbout.image === "/images/site/08-homepage-about.webp" || homeAbout.image === LEGACY_IMG.homeAbout || !homeAbout.image)) {
    await PageContent.updateOne(
      { _id: home._id },
      { $set: { "sections.about.image": IMG.founder, "sections.about.imageAlt": DEFAULT_PAGES.home.about.imageAlt } }
    );
    total++;
    console.log("Updated homepage about image to the founder headshot.");
  }

  const settings = await SiteSettings.findOne({ key: "site" }).lean();
  if (settings && map.has(settings.ogImage)) {
    await SiteSettings.updateOne({ key: "site" }, { $set: { ogImage: map.get(settings.ogImage) } });
    total++;
    console.log("Updated social sharing image.");
  }
  console.log(total ? `Done. ${total} image(s) updated. Redeploy (or restart the server) so cached pages pick up the new images.` : "Nothing to update.");
  await mongoose.disconnect();
}

main().catch(async (e) => { console.error(e.message); await mongoose.disconnect(); process.exit(1); });
