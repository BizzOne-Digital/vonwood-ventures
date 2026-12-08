"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Eye, EyeOff, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { deleteServiceAction, moveServiceAction, saveServiceAction, toggleServiceAction } from "@/actions/services";
import type { Division, ServiceItem } from "@/lib/content-types";
import { DIVISION_LABELS } from "@/lib/defaults";
import { Icon } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { ConfirmDialog } from "./ConfirmDialog";
import { IconPicker } from "./IconPicker";
import { ImageUploader } from "./ImageUploader";

type Draft = { title: string; slug: string; division: Division; description: string; image: string; icon: string; isActive: boolean };
const blank = (division: Division): Draft => ({ title: "", slug: "", division, description: "", image: "", icon: "file-text", isActive: true });

export function ServicesManager({ services, divisions }: { services: ServiceItem[]; divisions?: Division[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<{ id: string | null; draft: Draft } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toDelete, setToDelete] = useState<ServiceItem | null>(null);
  const [pending, start] = useTransition();
  const shown = divisions ?? (["document-concierge", "residential-services"] as Division[]);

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
    <div className="space-y-8">
      {shown.map((division) => {
        const list = services.filter((s) => s.division === division);
        return (
          <section key={division} className="rounded-2xl border border-line bg-white shadow-sm" aria-labelledby={`${division}-h`}>
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5 md:px-7">
              <div>
                <h2 id={`${division}-h`} className="font-sans text-lg font-semibold">
                  {DIVISION_LABELS[division]}
                </h2>
                <p className="text-sm text-muted">
                  {list.filter((s) => s.isActive).length} visible · {list.length} total. Visible services appear on the service page and in the appointment form.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setErrors({});
                  setEditing({ id: null, draft: blank(division) });
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-hunter px-4 font-semibold text-white hover:bg-hunter-deep"
              >
                <Plus className="h-4 w-4" aria-hidden="true" /> Add service
              </button>
            </header>
            <ul className="divide-y divide-line">
              {list.length === 0 && <li className="p-6 text-sm text-muted">No services yet.</li>}
              {list.map((s, i) => (
                <li key={s._id} className={cn("flex flex-col gap-3 p-4 sm:flex-row sm:items-center md:px-7", !s.isActive && "bg-ivory/60")}>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-petal-light text-hunter">
                    <Icon name={s.icon} className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ink">
                      {s.title}
                      {!s.isActive && <span className="ml-2 rounded bg-line px-2 py-0.5 text-xs font-medium text-muted">Hidden</span>}
                    </p>
                    <p className="truncate text-sm text-muted">{s.description}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Btn label="Move up" disabled={i === 0 || pending} onClick={() => run(() => moveServiceAction(s._id, "up"))}>
                      <ArrowUp className="h-4 w-4" />
                    </Btn>
                    <Btn label="Move down" disabled={i === list.length - 1 || pending} onClick={() => run(() => moveServiceAction(s._id, "down"))}>
                      <ArrowDown className="h-4 w-4" />
                    </Btn>
                    <Btn label={s.isActive ? "Hide from website" : "Show on website"} disabled={pending} onClick={() => run(() => toggleServiceAction(s._id, !s.isActive))}>
                      {s.isActive ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </Btn>
                    <Btn
                      label="Edit"
                      onClick={() => {
                        setErrors({});
                        setEditing({ id: s._id, draft: { title: s.title, slug: s.slug, division: s.division, description: s.description, image: s.image, icon: s.icon, isActive: s.isActive } });
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Btn>
                    <Btn label="Delete" danger onClick={() => setToDelete(s)}>
                      <Trash2 className="h-4 w-4" />
                    </Btn>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-hunter-deep/50 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="svc-edit-title">
          <div className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-6 py-4">
              <h2 id="svc-edit-title" className="font-sans text-lg font-semibold">
                {editing.id ? "Edit service" : "Add service"}
              </h2>
              <button type="button" className="grid h-10 w-10 place-items-center rounded-lg hover:bg-ivory" aria-label="Close" onClick={() => setEditing(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              className="space-y-5 p-6"
              onSubmit={(e) => {
                e.preventDefault();
                run(() => saveServiceAction(editing.id, editing.draft), () => setEditing(null));
              }}
            >
              <TextField label="Title" value={editing.draft.title} error={errors.title} onChange={(v) => setEditing({ ...editing, draft: { ...editing.draft, title: v } })} max={90} />
              <TextField
                label="URL identifier (optional)"
                help="Used for appointment links such as /contact?service=mobile-notary. Leave empty to generate from the title."
                value={editing.draft.slug}
                error={errors.slug}
                onChange={(v) => setEditing({ ...editing, draft: { ...editing.draft, slug: v.toLowerCase() } })}
                max={80}
              />
              <div>
                <label htmlFor="svc-division" className="label">
                  Division
                </label>
                <select id="svc-division" className="field" value={editing.draft.division} onChange={(e) => setEditing({ ...editing, draft: { ...editing.draft, division: e.target.value as Division } })}>
                  <option value="document-concierge">{DIVISION_LABELS["document-concierge"]}</option>
                  <option value="residential-services">{DIVISION_LABELS["residential-services"]}</option>
                </select>
              </div>
              <div>
                <label htmlFor="svc-desc" className="label">
                  Description
                </label>
                <textarea id="svc-desc" rows={3} maxLength={400} className="field" value={editing.draft.description} aria-invalid={!!errors.description} onChange={(e) => setEditing({ ...editing, draft: { ...editing.draft, description: e.target.value } })} />
                {errors.description && <p className="mt-1 text-sm text-[#b42318]">{errors.description}</p>}
              </div>
              <IconPicker label="Icon" value={editing.draft.icon} onChange={(v) => setEditing({ ...editing, draft: { ...editing.draft, icon: v } })} />
              <ImageUploader label="Image (optional)" help="1200 × 900px. Cards show the icon design when no image is set." folder="gallery" value={editing.draft.image} onChange={(url) => setEditing({ ...editing, draft: { ...editing.draft, image: url } })} />
              <label className="flex min-h-[44px] items-center gap-3">
                <input type="checkbox" className="h-5 w-5 accent-[#234735]" checked={editing.draft.isActive} onChange={(e) => setEditing({ ...editing, draft: { ...editing.draft, isActive: e.target.checked } })} />
                <span className="font-medium">Visible on the website and in the appointment form</span>
              </label>
              <div className="flex justify-end gap-3 border-t border-line pt-5">
                <button type="button" onClick={() => setEditing(null)} className="min-h-[44px] rounded-lg border border-line px-4 font-medium">
                  Cancel
                </button>
                <button type="submit" disabled={pending} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-hunter px-5 font-semibold text-white disabled:opacity-60">
                  {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} Save service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this service?"
        message={`"${toDelete?.title ?? ""}" will be removed from the website and the appointment form. This cannot be undone. Tip: hide it instead if you may need it later.`}
        busy={pending}
        onCancel={() => setToDelete(null)}
        onConfirm={() => toDelete && run(() => deleteServiceAction(toDelete._id), () => setToDelete(null))}
      />
    </div>
  );
}

export function Btn({ label, children, onClick, disabled, danger }: { label: string; children: React.ReactNode; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn("grid h-10 w-10 place-items-center rounded-lg border border-line bg-white hover:border-hunter disabled:opacity-40", danger ? "text-[#b42318] hover:border-[#b42318]" : "text-hunter")}
    >
      {children}
    </button>
  );
}

export function TextField({ label, value, onChange, error, help, max }: { label: string; value: string; onChange: (v: string) => void; error?: string; help?: string; max?: number }) {
  const id = label.replace(/\W+/g, "-").toLowerCase();
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <input id={id} className="field" value={value} maxLength={max} aria-invalid={!!error} onChange={(e) => onChange(e.target.value)} />
      {(error || help) && <p className={cn("mt-1 text-xs", error ? "text-sm text-[#b42318]" : "text-muted")}>{error ?? help}</p>}
    </div>
  );
}
