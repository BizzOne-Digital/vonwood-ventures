"use server";

import { revalidatePath, updateTag } from "next/cache";
import { isValidObjectId } from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { TAGS } from "@/lib/cache";
import { serviceSchema } from "@/lib/validations";
import { cleanupUploads } from "@/lib/uploads";
import { slugify, toPlain } from "@/lib/utils";
import type { ServiceItem } from "@/lib/content-types";
import { Service } from "@/models/Service";
import { actionError, zodToFieldErrors, type ActionResult } from "./result";

function invalidate() {
  updateTag(TAGS.services);
  ["/", "/document-concierge", "/residential-services", "/contact"].forEach((p) => revalidatePath(p));
}

export async function listServicesAction(): Promise<ServiceItem[]> {
  await requireAdmin();
  await connectDB();
  return toPlain(await Service.find({}).sort({ division: 1, displayOrder: 1, createdAt: 1 }).lean());
}

async function uniqueSlug(base: string, excludeId?: string) {
  let slug = base || "service";
  let n = 2;
  while (await Service.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) slug = `${base}-${n++}`;
  return slug;
}

export async function saveServiceAction(id: string | null, input: unknown): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = serviceSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: zodToFieldErrors(parsed.error) };
    await connectDB();
    const data = parsed.data;

    if (id) {
      if (!isValidObjectId(id)) return { ok: false, message: "Service not found." };
      const before = await Service.findById(id, { image: 1 }).lean();
      if (!before) return { ok: false, message: "Service not found." };
      const slug = await uniqueSlug(data.slug || slugify(data.title), id);
      await Service.updateOne({ _id: id }, { $set: { ...data, slug } }, { runValidators: true });
      invalidate();
      if (before.image && before.image !== data.image) await cleanupUploads([before.image]);
      return { ok: true, message: "Service updated." };
    }

    const slug = await uniqueSlug(data.slug || slugify(data.title));
    const last = await Service.findOne({ division: data.division }, { displayOrder: 1 }).sort({ displayOrder: -1 }).lean();
    await Service.create({ ...data, slug, displayOrder: (last?.displayOrder ?? -1) + 1 });
    invalidate();
    return { ok: true, message: "Service created." };
  } catch (err) {
    return actionError(err);
  }
}

export async function toggleServiceAction(id: string, isActive: boolean): Promise<ActionResult> {
  try {
    await requireAdmin();
    if (!isValidObjectId(id)) return { ok: false, message: "Service not found." };
    await connectDB();
    await Service.updateOne({ _id: id }, { $set: { isActive: Boolean(isActive) } });
    invalidate();
    return { ok: true, message: isActive ? "Service is now visible." : "Service hidden from the website." };
  } catch (err) {
    return actionError(err);
  }
}

export async function moveServiceAction(id: string, direction: "up" | "down"): Promise<ActionResult> {
  try {
    await requireAdmin();
    if (!isValidObjectId(id)) return { ok: false, message: "Service not found." };
    await connectDB();
    const svc = await Service.findById(id).lean();
    if (!svc) return { ok: false, message: "Service not found." };
    const siblings = await Service.find({ division: svc.division }, { _id: 1 }).sort({ displayOrder: 1, createdAt: 1 }).lean();
    const ids = siblings.map((s) => String(s._id));
    const i = ids.indexOf(id);
    const j = direction === "up" ? i - 1 : i + 1;
    if (j < 0 || j >= ids.length) return { ok: true };
    [ids[i], ids[j]] = [ids[j], ids[i]];
    await Service.bulkWrite(ids.map((sid, order) => ({ updateOne: { filter: { _id: sid }, update: { $set: { displayOrder: order } } } })));
    invalidate();
    return { ok: true };
  } catch (err) {
    return actionError(err);
  }
}

export async function deleteServiceAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    if (!isValidObjectId(id)) return { ok: false, message: "Service not found." };
    await connectDB();
    const svc = await Service.findByIdAndDelete(id).lean();
    invalidate();
    if (svc?.image) await cleanupUploads([svc.image]);
    return { ok: true, message: "Service deleted." };
  } catch (err) {
    return actionError(err);
  }
}
