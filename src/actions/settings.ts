"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { TAGS } from "@/lib/cache";
import { collectImageUrls, contactSettingsSchema, settingsSchema } from "@/lib/content-spec";
import { settingsDataToDoc, settingsDocToData } from "@/lib/content";
import type { SiteSettingsData } from "@/lib/content-types";
import { cleanupUploads } from "@/lib/uploads";
import { SiteSettings } from "@/models/SiteSettings";
import { actionError, zodToFieldErrors, type ActionResult } from "./result";
import { toPlain } from "@/lib/utils";

async function persist(data: SiteSettingsData) {
  const before = await SiteSettings.findOne({ key: "site" }, { logo: 1, favicon: 1, ogImage: 1 }).lean();
  await SiteSettings.updateOne({ key: "site" }, { $set: settingsDataToDoc(data) }, { upsert: true, runValidators: true });
  updateTag(TAGS.settings);
  revalidatePath("/", "layout");
  await cleanupUploads(collectImageUrls(before));
}

export async function saveSettingsAction(input: unknown): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = settingsSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: zodToFieldErrors(parsed.error) };
    await connectDB();
    await persist(parsed.data as SiteSettingsData);
    return { ok: true, message: "Website settings saved." };
  } catch (err) {
    return actionError(err);
  }
}

/** Contact page editor: updates only contact details and social links. */
export async function saveContactSettingsAction(input: unknown): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = contactSettingsSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: zodToFieldErrors(parsed.error) };
    await connectDB();
    const current = settingsDocToData(toPlain(await SiteSettings.findOne({ key: "site" }).lean()));
    await persist({ ...current, ...(parsed.data as Pick<SiteSettingsData, "contact" | "socialLinks">) });
    return { ok: true, message: "Contact details saved." };
  } catch (err) {
    return actionError(err);
  }
}

export async function loadSettingsForEdit() {
  await requireAdmin();
  await connectDB();
  return settingsDocToData(toPlain(await SiteSettings.findOne({ key: "site" }).lean()));
}
