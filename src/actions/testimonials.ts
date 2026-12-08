"use server";

import { revalidatePath, updateTag } from "next/cache";
import { isValidObjectId } from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { TAGS } from "@/lib/cache";
import { testimonialSchema } from "@/lib/validations";
import { cleanupUploads } from "@/lib/uploads";
import { toPlain } from "@/lib/utils";
import type { TestimonialItem } from "@/lib/content-types";
import { Testimonial } from "@/models/Testimonial";
import { actionError, zodToFieldErrors, type ActionResult } from "./result";

function invalidate() {
  updateTag(TAGS.testimonials);
  revalidatePath("/");
}

export async function listTestimonialsAction(page = 1): Promise<{ items: TestimonialItem[]; total: number; pageSize: number }> {
  await requireAdmin();
  await connectDB();
  const pageSize = 20;
  const p = Math.max(1, Math.floor(page));
  const [items, total] = await Promise.all([
    Testimonial.find({}).sort({ displayOrder: 1, createdAt: -1 }).skip((p - 1) * pageSize).limit(pageSize).lean(),
    Testimonial.countDocuments(),
  ]);
  return { items: toPlain(items), total, pageSize };
}

export async function saveTestimonialAction(id: string | null, input: unknown): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = testimonialSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: zodToFieldErrors(parsed.error) };
    await connectDB();
    if (id) {
      if (!isValidObjectId(id)) return { ok: false, message: "Testimonial not found." };
      const before = await Testimonial.findById(id, { image: 1 }).lean();
      if (!before) return { ok: false, message: "Testimonial not found." };
      await Testimonial.updateOne({ _id: id }, { $set: parsed.data }, { runValidators: true });
      invalidate();
      if (before.image && before.image !== parsed.data.image) await cleanupUploads([before.image]);
      return { ok: true, message: "Testimonial updated." };
    }
    const last = await Testimonial.findOne({}, { displayOrder: 1 }).sort({ displayOrder: -1 }).lean();
    await Testimonial.create({ ...parsed.data, displayOrder: (last?.displayOrder ?? -1) + 1 });
    invalidate();
    return { ok: true, message: "Testimonial added." };
  } catch (err) {
    return actionError(err);
  }
}

export async function moveTestimonialAction(id: string, direction: "up" | "down"): Promise<ActionResult> {
  try {
    await requireAdmin();
    if (!isValidObjectId(id)) return { ok: false, message: "Testimonial not found." };
    await connectDB();
    const all = await Testimonial.find({}, { _id: 1 }).sort({ displayOrder: 1, createdAt: -1 }).lean();
    const ids = all.map((t) => String(t._id));
    const i = ids.indexOf(id);
    const j = direction === "up" ? i - 1 : i + 1;
    if (i < 0 || j < 0 || j >= ids.length) return { ok: true };
    [ids[i], ids[j]] = [ids[j], ids[i]];
    await Testimonial.bulkWrite(ids.map((tid, order) => ({ updateOne: { filter: { _id: tid }, update: { $set: { displayOrder: order } } } })));
    invalidate();
    return { ok: true };
  } catch (err) {
    return actionError(err);
  }
}

export async function deleteTestimonialAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    if (!isValidObjectId(id)) return { ok: false, message: "Testimonial not found." };
    await connectDB();
    const t = await Testimonial.findByIdAndDelete(id).lean();
    invalidate();
    if (t?.image) await cleanupUploads([t.image]);
    return { ok: true, message: "Testimonial deleted." };
  } catch (err) {
    return actionError(err);
  }
}
