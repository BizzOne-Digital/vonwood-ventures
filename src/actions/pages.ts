"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { collectImageUrls, PAGE_META, PAGE_SLUGS, pageSchemas, type PageSlug } from "@/lib/content-spec";
import { contentToPageDoc, pageDocToContent } from "@/lib/content";
import { cleanupUploads } from "@/lib/uploads";
import { PageContent } from "@/models/PageContent";
import { actionError, zodToFieldErrors, type ActionResult } from "./result";
import { toPlain } from "@/lib/utils";
import { z } from "zod";

function invalidatePage(slug: PageSlug) {
  updateTag(PAGE_META[slug].tag);
  revalidatePath(PAGE_META[slug].path);
  // How It Works and division cards from the homepage are reused on other pages.
  if (slug === "home") PAGE_SLUGS.forEach((s) => revalidatePath(PAGE_META[s].path));
  revalidatePath("/sitemap.xml");
}

export async function savePageAction(slug: PageSlug, content: unknown): Promise<ActionResult> {
  try {
    await requireAdmin();
    if (!PAGE_SLUGS.includes(slug)) return { ok: false, message: "Unknown page." };
    const parsed = pageSchemas[slug].safeParse(content);
    if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: zodToFieldErrors(parsed.error) };

    await connectDB();
    const before = await PageContent.findOne({ slug }, { hero: 1, sections: 1 }).lean();
    const previousImages = collectImageUrls(before);

    await PageContent.updateOne({ slug }, { $set: { slug, ...contentToPageDoc(parsed.data) } }, { upsert: true, runValidators: true });
    invalidatePage(slug);
    await cleanupUploads(previousImages);
    return { ok: true, message: "Page saved. Changes are live." };
  } catch (err) {
    return actionError(err);
  }
}

const seoSchema = z.object({ title: z.string().trim().min(1).max(70), description: z.string().trim().min(1).max(170) }).strict();

export async function savePageSeoAction(slug: PageSlug, seo: unknown): Promise<ActionResult> {
  try {
    await requireAdmin();
    if (!PAGE_SLUGS.includes(slug)) return { ok: false, message: "Unknown page." };
    const parsed = seoSchema.safeParse(seo);
    if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: zodToFieldErrors(parsed.error) };
    await connectDB();
    const existing = await PageContent.findOne({ slug }).lean();
    if (!existing) {
      const full = pageDocToContent(slug, null) as unknown as Record<string, unknown>;
      await PageContent.create({ slug, ...contentToPageDoc({ ...full, seo: parsed.data }) });
    } else {
      await PageContent.updateOne({ slug }, { $set: { seo: parsed.data } });
    }
    invalidatePage(slug);
    return { ok: true, message: "SEO settings saved." };
  } catch (err) {
    return actionError(err);
  }
}

/** Admin read: always fresh, never from the public cache. */
export async function loadPageForEdit(slug: PageSlug) {
  await requireAdmin();
  await connectDB();
  const doc = await PageContent.findOne({ slug }).lean();
  return { content: pageDocToContent(slug, toPlain(doc)), updatedAt: doc?.updatedAt ? new Date(doc.updatedAt).toISOString() : null };
}
