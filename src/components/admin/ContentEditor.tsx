"use client";

import { useEffect, useId, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ChevronDown, Loader2, Plus, Save, Trash2, Undo2 } from "lucide-react";
import { toast } from "sonner";
import type { Field } from "@/lib/content-spec";
import { ICON_NAMES } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { IconPicker } from "./IconPicker";
import { ImageUploader } from "./ImageUploader";
import { setDirty } from "./dirty";

type Obj = Record<string, unknown>;
type SaveResult = { ok: boolean; message?: string; fieldErrors?: Record<string, string> };

function emptyFor(fields: Field[]): Obj {
  const o: Obj = {};
  for (const f of fields) {
    if (f.type === "group") o[f.key] = emptyFor(f.fields);
    else if (f.type === "list") o[f.key] = [];
    else if (f.type === "icon") o[f.key] = ICON_NAMES[0];
    else o[f.key] = "";
  }
  return o;
}

function setIn(obj: unknown, path: (string | number)[], value: unknown): unknown {
  if (path.length === 0) return value;
  const [head, ...rest] = path;
  if (Array.isArray(obj)) {
    const copy = [...obj];
    copy[head as number] = setIn(copy[head as number], rest, value);
    return copy;
  }
  const o = (obj ?? {}) as Obj;
  return { ...o, [head]: setIn(o[head as string], rest, value) };
}

export function ContentEditor({
  id,
  title,
  description,
  spec,
  initial,
  save,
  previewHref,
}: {
  id: string;
  title: string;
  description?: string;
  spec: Field[];
  initial: Obj;
  save: (value: Obj) => Promise<SaveResult>;
  previewHref?: string;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [value, setValue] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const dirty = useMemo(() => JSON.stringify(value) !== JSON.stringify(saved), [value, saved]);

  useEffect(() => {
    setDirty(id, dirty);
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, id]);
  useEffect(() => () => setDirty(id, false), [id]);

  const update = (path: (string | number)[], v: unknown) => setValue((prev) => setIn(prev, path, v) as Obj);

  const onSave = () =>
    start(async () => {
      const res = await save(value);
      if (res.ok) {
        setSaved(value);
        setErrors({});
        toast.success(res.message ?? "Saved.");
        router.refresh();
      } else {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.message ?? "Could not save.");
      }
    });

  return (
    <section className="rounded-2xl border border-line bg-white shadow-sm" aria-labelledby={`${id}-title`}>
      <header className="flex flex-col gap-3 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between md:px-7">
        <div>
          <h2 id={`${id}-title`} className="font-sans text-lg font-semibold text-ink">
            {title}
          </h2>
          {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
        </div>
        {previewHref && (
          <a href={previewHref} target="_blank" rel="noopener" className="text-sm font-semibold text-hunter underline underline-offset-4">
            View live page
          </a>
        )}
      </header>

      <div className="space-y-4 p-5 md:p-7">
        {spec.map((f) => (
          <FieldRenderer key={f.key} field={f} value={(value as Obj)[f.key]} path={[f.key]} update={update} errors={errors} topLevel />
        ))}
      </div>

      <footer className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 rounded-b-2xl border-t border-line bg-white/95 px-5 py-4 backdrop-blur md:px-7">
        <p className={cn("text-sm", dirty ? "font-medium text-gold-deep" : "text-muted")} aria-live="polite">
          {dirty ? "You have unsaved changes." : "All changes saved."}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={!dirty || pending}
            onClick={() => {
              setValue(saved);
              setErrors({});
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line px-4 font-medium text-ink hover:bg-ivory disabled:opacity-50"
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" /> Discard
          </button>
          <button type="button" disabled={!dirty || pending} onClick={onSave} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-hunter px-5 font-semibold text-white hover:bg-hunter-deep disabled:opacity-50">
            {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
            {pending ? "Saving…" : "Save changes"}
          </button>
        </div>
      </footer>
    </section>
  );
}

function FieldRenderer({
  field,
  value,
  path,
  update,
  errors,
  topLevel,
}: {
  field: Field;
  value: unknown;
  path: (string | number)[];
  update: (path: (string | number)[], v: unknown) => void;
  errors: Record<string, string>;
  topLevel?: boolean;
}) {
  const id = useId();
  const key = path.join(".");
  const error = errors[key];

  switch (field.type) {
    case "text":
    case "link": {
      const v = String(value ?? "");
      const max = field.type === "text" ? field.max : 500;
      return (
        <div>
          <label htmlFor={id} className="label">
            {field.label}
          </label>
          <input id={id} className="field" value={v} maxLength={max} onChange={(e) => update(path, e.target.value)} aria-invalid={!!error} aria-describedby={`${id}-help`} />
          <Help id={`${id}-help`} help={field.help} error={error} count={field.type === "text" && max ? `${v.length}/${max}` : undefined} />
        </div>
      );
    }
    case "textarea": {
      const v = String(value ?? "");
      return (
        <div>
          <label htmlFor={id} className="label">
            {field.label}
          </label>
          <textarea id={id} className="field resize-y" rows={field.rows ?? 3} value={v} maxLength={field.max} onChange={(e) => update(path, e.target.value)} aria-invalid={!!error} aria-describedby={`${id}-help`} />
          <Help id={`${id}-help`} help={field.help} error={error} count={field.max ? `${v.length}/${field.max}` : undefined} />
        </div>
      );
    }
    case "image":
      return <ImageUploader label={field.label} help={field.help} folder={field.folder ?? "pages"} value={String(value ?? "")} onChange={(url) => update(path, url)} error={error} />;
    case "icon":
      return <IconPicker label={field.label} value={String(value ?? "")} onChange={(v) => update(path, v)} />;
    case "group": {
      const obj = (value ?? {}) as Obj;
      const inner = (
        <div className="space-y-5">
          {field.fields.map((f) => (
            <FieldRenderer key={f.key} field={f} value={obj[f.key]} path={[...path, f.key]} update={update} errors={errors} />
          ))}
        </div>
      );
      if (!topLevel) {
        return (
          <fieldset className="rounded-xl border border-line p-4">
            <legend className="px-1 text-sm font-semibold text-hunter">{field.label}</legend>
            {inner}
          </fieldset>
        );
      }
      const hasError = Object.keys(errors).some((k) => k.startsWith(`${key}.`));
      return (
        <details className="group rounded-xl border border-line bg-ivory/40 open:bg-white" open={hasError || undefined}>
          <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
            <span>
              <span className="font-semibold text-hunter">{field.label}</span>
              {hasError && <span className="ml-2 rounded bg-[#fef3f2] px-2 py-0.5 text-xs font-semibold text-[#b42318]">Needs attention</span>}
              {field.help && <span className="block text-xs text-muted">{field.help}</span>}
            </span>
            <ChevronDown className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="border-t border-line p-4 md:p-5">{inner}</div>
        </details>
      );
    }
    case "list": {
      const items = (Array.isArray(value) ? value : []) as Obj[];
      const max = field.max ?? 12;
      const min = field.min ?? 0;
      const move = (from: number, to: number) => {
        const copy = [...items];
        [copy[from], copy[to]] = [copy[to], copy[from]];
        update(path, copy);
      };
      return (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="label !mb-0">{field.label}</p>
            <span className="text-xs text-muted">
              {items.length}/{max}
            </span>
          </div>
          {error && (
            <p role="alert" className="mb-2 text-sm text-[#b42318]">
              {error}
            </p>
          )}
          <ol className="space-y-3">
            {items.map((item, i) => (
              <li key={i} className="rounded-xl border border-line bg-ivory/50 p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-hunter">
                    {field.itemLabel} {i + 1}
                  </span>
                  <div className="flex gap-1">
                    <IconBtn label={`Move ${field.itemLabel} ${i + 1} up`} disabled={i === 0} onClick={() => move(i, i - 1)}>
                      <ArrowUp className="h-4 w-4" />
                    </IconBtn>
                    <IconBtn label={`Move ${field.itemLabel} ${i + 1} down`} disabled={i === items.length - 1} onClick={() => move(i, i + 1)}>
                      <ArrowDown className="h-4 w-4" />
                    </IconBtn>
                    <IconBtn label={`Remove ${field.itemLabel} ${i + 1}`} disabled={items.length <= min} danger onClick={() => update(path, items.filter((_, k) => k !== i))}>
                      <Trash2 className="h-4 w-4" />
                    </IconBtn>
                  </div>
                </div>
                <div className="space-y-4">
                  {field.fields.map((f) => (
                    <FieldRenderer key={f.key} field={f} value={item[f.key]} path={[...path, i, f.key]} update={update} errors={errors} />
                  ))}
                </div>
              </li>
            ))}
          </ol>
          {items.length < max && (
            <button type="button" onClick={() => update(path, [...items, emptyFor(field.fields)])} className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-dashed border-hunter/50 px-4 text-sm font-semibold text-hunter hover:bg-petal-light">
              <Plus className="h-4 w-4" aria-hidden="true" /> Add {field.itemLabel.toLowerCase()}
            </button>
          )}
        </div>
      );
    }
  }
}

function Help({ id, help, error, count }: { id: string; help?: string; error?: string; count?: string }) {
  return (
    <div id={id} className="mt-1 flex justify-between gap-3 text-xs">
      <span className={error ? "text-[#b42318]" : "text-muted"} role={error ? "alert" : undefined}>
        {error ?? help}
      </span>
      {count && <span className="shrink-0 text-muted">{count}</span>}
    </div>
  );
}

function IconBtn({ label, children, onClick, disabled, danger }: { label: string; children: React.ReactNode; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn("grid h-9 w-9 place-items-center rounded-lg border border-line bg-white disabled:opacity-40", danger ? "text-[#b42318]" : "text-hunter")}
    >
      {children}
    </button>
  );
}
