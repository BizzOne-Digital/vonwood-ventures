/**
 * Round 2 client revisions for an EXISTING database.
 * Each field is changed only while it still holds the exact first-draft text, so anything
 * edited in the admin is left alone. New sections (loan signing, apostille, highlights)
 * appear automatically from the defaults. Safe to run more than once.
 *   npm run apply-revisions
 */
import "dotenv/config";
import mongoose from "mongoose";
import { DEFAULT_PAGES, DEFAULT_SETTINGS, DRAFT1_FACEBOOK, DRAFT1_FOUNDER_BIO } from "../src/lib/defaults";
const ROUND2_FACEBOOK = "https://www.facebook.com/people/VonWood-Ventures-LLC/61594298288595/";
import { PageContent } from "../src/models/PageContent";
import { SiteSettings } from "../src/models/SiteSettings";

type Change = { slug: string; path: string; from: string; to: string };
const D = DEFAULT_PAGES;
const CHANGES: Change[] = [
  { slug: "home", path: "hero.headingLead", from: "Professional Document Concierge and", to: D.home.hero.headingLead },
  { slug: "home", path: "hero.headingHighlight", from: "Residential Services", to: D.home.hero.headingHighlight },
  { slug: "about", path: "sections.founder.body", from: DRAFT1_FOUNDER_BIO, to: D.about.founder.body },
  { slug: "residential-services", path: "hero.buttonLabel", from: "Request an Appointment", to: D["residential-services"].hero.buttonLabel },
  { slug: "residential-services", path: "sections.support.buttonLabel", from: "Request an Appointment", to: D["residential-services"].support.buttonLabel },
  { slug: "residential-services", path: "sections.cta.buttonLabel", from: "Request an Appointment", to: D["residential-services"].cta.buttonLabel },
  {
    slug: "residential-services",
    path: "sections.cta.description",
    from: "Request an appointment and we will follow up to understand your property and goals.",
    to: D["residential-services"].cta.description,
  },
];

const get = (obj: unknown, path: string) => path.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), obj);

async function main() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set.");
  await mongoose.connect(process.env.MONGODB_URI);
  let total = 0;
  for (const c of CHANGES) {
    const doc = await PageContent.findOne({ slug: c.slug }).lean();
    if (doc && get(doc, c.path) === c.from) {
      await PageContent.updateOne({ _id: doc._id }, { $set: { [c.path]: c.to } });
      total++;
      console.log(`Updated ${c.slug}: ${c.path}`);
    }
  }
  // Division card buttons ("Learn More" -> specific labels).
  const home = await PageContent.findOne({ slug: "home" }).lean();
  const cards = get(home, "sections.divisions.cards") as { buttonLabel?: string; href?: string }[] | undefined;
  if (home && Array.isArray(cards)) {
    let n = 0;
    const next = cards.map((card) => {
      const def = D.home.divisions.cards.find((d) => d.href === card.href);
      if (def && card.buttonLabel === "Learn More") { n++; return { ...card, buttonLabel: def.buttonLabel }; }
      return card;
    });
    if (n) {
      await PageContent.updateOne({ _id: home._id }, { $set: { "sections.divisions.cards": next } });
      total += n;
      console.log(`Updated ${n} division card button(s).`);
    }
  }
  // Round 3: remove the real estate badge under the headline (client is confirming Maryland wording).
  const home3 = await PageContent.findOne({ slug: "home" }).lean();
  const trust = get(home3, "hero.trust") as { label?: string }[] | undefined;
  if (home3 && Array.isArray(trust) && trust.some((t) => t.label === "Licensed Real Estate Professional")) {
    await PageContent.updateOne({ _id: home3._id }, { $set: { "hero.trust": trust.filter((t) => t.label !== "Licensed Real Estate Professional") } });
    total++;
    console.log("Removed the Licensed Real Estate Professional badge.");
  }
  const settings = await SiteSettings.findOne({ key: "site" }).lean();
  const fb = (settings?.socialLinks as { facebook?: string } | undefined)?.facebook;
  if (settings && fb && [DRAFT1_FACEBOOK, ROUND2_FACEBOOK].includes(fb)) {
    await SiteSettings.updateOne({ key: "site" }, { $set: { "socialLinks.facebook": DEFAULT_SETTINGS.socialLinks.facebook } });
    total++;
    console.log("Updated Facebook link.");
  }
  // Approved logo: only fill an empty logo, never replace one uploaded in the admin.
  if (settings && !settings.logo) {
    await SiteSettings.updateOne({ key: "site" }, { $set: { logo: DEFAULT_SETTINGS.brand.logo } });
    total++;
    console.log("Added the approved logo.");
  }
  console.log(total ? `Done. ${total} field(s) updated. Redeploy (or restart the server) so cached pages refresh.` : "Nothing to update.");
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err instanceof Error ? err.message : err);
  await mongoose.disconnect();
  process.exit(1);
});
