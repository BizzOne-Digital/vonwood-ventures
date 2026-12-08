"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowDown, ArrowUp, Loader2, Pencil, Plus, Quote, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { deleteTestimonialAction, moveTestimonialAction, saveTestimonialAction } from "@/actions/testimonials";
import type { TestimonialItem } from "@/lib/content-types";
import { ConfirmDialog } from "./ConfirmDialog";
import { ImageUploader } from "./ImageUploader";
import { Btn, TextField } from "./ServicesManager";

type Draft = { customerName: string; content: string; serviceCategory: string; image: string; isPublished: boolean };
const blank: Draft = { customerName: "", content: "", serviceCategory: "", image: "", isPublished: false };

export function TestimonialsManager({ items, total, page, pageSize }: { items: TestimonialItem[]; total: number; page: number; pageSize: number }) {
  const router = useRouter();
  const [editing, setEditing] = useState<{ id: string | null; draft: Draft } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toDelete, setToDelete] = useState<TestimonialItem | null>(null);
  const [pending, start] = useTransition();
  const pages = Math.max(1, Math.ceil(total / pageSize));

  const run = (fn: () => Promise<{ ok: boolean; message?: string; fieldErrors?: Record<string, string> }>, after?: () => void) =>
    start(async () => {
      const r = await fn();
      if (r.ok) {
        if (r.message) toast.success(r.message);
        after?.();
        router.refresh();
      } else {
        setErrors(r.fieldErrors ?? {});
        toast.error(r.message ?? "Something went wrong.");
      }
    });

  return (
    <section className="rounded-2xl border border-line bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5 md:px-7">
        <div>
          <h2 className="font-sans text-lg font-semibold">Testimonials</h2>
          <p className="text-sm text-muted">Only add genuine reviews you have permission to publish. The homepage section is hidden until one is published.</p>
        </div>
        <button type="button" onClick={() => { setErrors({}); setEditing({ id: null, draft: blank }); }} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-hunter px-4 font-semibold text-white hover:bg-hunter-deep">
          <Plus className="h-4 w-4" aria-hidden="true" /> Add testimonial
        </button>
      </header>
      <ul className="divide-y divide-line">
        {items.length === 0 && (
          <li className="flex flex-col items-center p-10 text-center text-muted">
            <Quote className="h-8 w-8 text-gold" aria-hidden="true" />
            <p className="mt-3">No testimonials yet.</p>
          </li>
        )}
        {items.map((t, i) => (
          <li key={t._id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center md:px-7">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {t.customerName}
                <span className={t.isPublished ? "ml-2 rounded bg-hunter/10 px-2 py-0.5 text-xs font-medium text-hunter" : "ml-2 rounded bg-line px-2 py-0.5 text-xs font-medium text-muted"}>
                  {t.isPublished ? "Published" : "Hidden"}
                </span>
              </p>
              <p className="line-clamp-2 text-sm text-muted">{t.content}</p>
            </div>
            <div className="flex gap-1.5">
              <Btn label="Move up" disabled={(page === 1 && i === 0) || pending} onClick={() => run(() => moveTestimonialAction(t._id, "up"))}>
                <ArrowUp className="h-4 w-4" />
              </Btn>
              <Btn label="Move down" disabled={(page === pages && i === items.length - 1) || pending} onClick={() => run(() => moveTestimonialAction(t._id, "down"))}>
                <ArrowDown className="h-4 w-4" />
              </Btn>
              <Btn label="Edit" onClick={() => { setErrors({}); setEditing({ id: t._id, draft: { customerName: t.customerName, content: t.content, serviceCategory: t.serviceCategory, image: t.image, isPublished: t.isPublished } }); }}>
                <Pencil className="h-4 w-4" />
              </Btn>
              <Btn label="Delete" danger onClick={() => setToDelete(t)}>
                <Trash2 className="h-4 w-4" />
              </Btn>
            </div>
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <nav className="flex items-center justify-between border-t border-line p-4 text-sm md:px-7" aria-label="Pagination">
          <span className="text-muted">Page {page} of {pages}</span>
          <div className="flex gap-2">
            {page > 1 && <Link className="rounded-lg border border-line px-3 py-2" href={`?page=${page - 1}`}>Previous</Link>}
            {page < pages && <Link className="rounded-lg border border-line px-3 py-2" href={`?page=${page + 1}`}>Next</Link>}
          </div>
        </nav>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-hunter-deep/50 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="t-edit-title">
          <div className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-6 py-4">
              <h2 id="t-edit-title" className="font-sans text-lg font-semibold">{editing.id ? "Edit testimonial" : "Add testimonial"}</h2>
              <button type="button" className="grid h-10 w-10 place-items-center rounded-lg hover:bg-ivory" aria-label="Close" onClick={() => setEditing(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form className="space-y-5 p-6" onSubmit={(e) => { e.preventDefault(); run(() => saveTestimonialAction(editing.id, editing.draft), () => setEditing(null)); }}>
              <TextField label="Customer name" value={editing.draft.customerName} error={errors.customerName} max={80} onChange={(v) => setEditing({ ...editing, draft: { ...editing.draft, customerName: v } })} />
              <div>
                <label htmlFor="t-content" className="label">Review text</label>
                <textarea id="t-content" rows={5} maxLength={900} className="field" value={editing.draft.content} aria-invalid={!!errors.content} onChange={(e) => setEditing({ ...editing, draft: { ...editing.draft, content: e.target.value } })} />
                {errors.content && <p className="mt-1 text-sm text-[#b42318]">{errors.content}</p>}
              </div>
              <TextField label="Service category (optional)" value={editing.draft.serviceCategory} max={90} onChange={(v) => setEditing({ ...editing, draft: { ...editing.draft, serviceCategory: v } })} />
              <ImageUploader label="Customer photo (optional, with permission)" help="Square, at least 200 × 200px." folder="gallery" value={editing.draft.image} onChange={(url) => setEditing({ ...editing, draft: { ...editing.draft, image: url } })} />
              <label className="flex min-h-[44px] items-center gap-3">
                <input type="checkbox" className="h-5 w-5 accent-[#234735]" checked={editing.draft.isPublished} onChange={(e) => setEditing({ ...editing, draft: { ...editing.draft, isPublished: e.target.checked } })} />
                <span className="font-medium">Published on the website</span>
              </label>
              <div className="flex justify-end gap-3 border-t border-line pt-5">
                <button type="button" onClick={() => setEditing(null)} className="min-h-[44px] rounded-lg border border-line px-4 font-medium">Cancel</button>
                <button type="submit" disabled={pending} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-hunter px-5 font-semibold text-white disabled:opacity-60">
                  {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} Save testimonial
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this testimonial?"
        message={`The review from ${toDelete?.customerName ?? ""} will be permanently removed.`}
        busy={pending}
        onCancel={() => setToDelete(null)}
        onConfirm={() => toDelete && run(() => deleteTestimonialAction(toDelete._id), () => setToDelete(null))}
      />
    </section>
  );
}
