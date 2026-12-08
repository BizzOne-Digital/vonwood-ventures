"use client";

import { useCallback, useId, useRef, useState } from "react";
import { ImagePlus, Loader2, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils";

const ACCEPT = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX = 8 * 1024 * 1024;
const SINGLE_LIMIT = 1.8 * 1024 * 1024; // below Vercel's request body limit
const CHUNK = 1.5 * 1024 * 1024;

type UploadResult = { success: boolean; url?: string; message?: string; width?: number; height?: number; size?: number };

async function post(fd: FormData): Promise<UploadResult> {
  const res = await fetch("/api/upload", { method: "POST", body: fd, credentials: "same-origin" });
  const data = (await res.json().catch(() => ({ success: false, message: "Upload failed." }))) as UploadResult;
  if (!res.ok || !data.success) throw new Error(data.message || "Upload failed.");
  return data;
}

export async function uploadImage(file: File, folder: string, onProgress: (pct: number) => void): Promise<UploadResult> {
  if (file.size <= SINGLE_LIMIT) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);
    onProgress(15);
    const r = await post(fd);
    onProgress(100);
    return r;
  }
  // Chunked fallback for larger images.
  const total = Math.ceil(file.size / CHUNK);
  const uploadId = crypto.randomUUID();
  let last: UploadResult = { success: false };
  for (let i = 0; i < total; i++) {
    const fd = new FormData();
    fd.append("file", file.slice(i * CHUNK, Math.min(file.size, (i + 1) * CHUNK)), "chunk");
    fd.append("folder", folder);
    fd.append("uploadId", uploadId);
    fd.append("chunkIndex", String(i));
    fd.append("totalChunks", String(total));
    fd.append("totalSize", String(file.size));
    last = await post(fd);
    onProgress(Math.round(((i + 1) / total) * 100));
  }
  return last;
}

function readDimensions(file: File) {
  return new Promise<{ w: number; h: number } | null>((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      resolve({ w: img.naturalWidth, h: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      resolve(null);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}

export function ImageUploader({
  value,
  onChange,
  folder = "pages",
  label,
  help,
  error,
}: {
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  label: string;
  help?: string;
  error?: string;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [msg, setMsg] = useState("");
  const [info, setInfo] = useState("");

  const handle = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      setMsg("");
      if (!ACCEPT.includes(file.type)) return setMsg("Please choose a JPEG, PNG, WebP, or GIF image.");
      if (file.size > MAX) return setMsg(`This image is ${(file.size / 1048576).toFixed(1)} MB. The maximum is 8 MB.`);
      const dims = await readDimensions(file);
      if (!dims) return setMsg("This file could not be read as an image.");
      setBusy(true);
      setProgress(3);
      try {
        const r = await uploadImage(file, folder, setProgress);
        if (r.url) {
          onChange(r.url);
          setInfo(`${dims.w} × ${dims.h}px · ${(file.size / 1024).toFixed(0)} KB`);
        }
      } catch (e) {
        setMsg((e as Error).message);
      } finally {
        setBusy(false);
        if (input.current) input.current.value = "";
      }
    },
    [folder, onChange]
  );

  return (
    <div>
      <p className="label" id={`${id}-label`}>
        {label}
      </p>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          void handle(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          "relative flex flex-col gap-4 rounded-xl border-2 border-dashed p-4 transition-colors sm:flex-row sm:items-center",
          drag ? "border-gold bg-petal-light" : "border-line bg-white",
          error && "border-[#b42318]"
        )}
      >
        <div className="relative grid h-28 w-full shrink-0 place-items-center overflow-hidden rounded-lg bg-ivory sm:w-44">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="Current image preview" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="h-8 w-8 text-muted" aria-hidden="true" />
          )}
          {busy && (
            <div className="absolute inset-0 grid place-items-center bg-white/80">
              <Loader2 className="h-6 w-6 animate-spin text-hunter" aria-hidden="true" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 text-sm">
          <p className="text-ink/80">
            Drag and drop an image, or{" "}
            <button type="button" className="font-semibold text-hunter underline underline-offset-2" onClick={() => input.current?.click()} disabled={busy}>
              browse files
            </button>
            .
          </p>
          <p className="mt-1 text-xs text-muted">JPEG, PNG, WebP, or GIF · up to 8 MB. {help}</p>
          {info && <p className="mt-1 text-xs text-hunter">Uploaded: {info}</p>}
          {busy && (
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Upload progress">
              <div className="h-full bg-hunter transition-[width] duration-300" style={{ width: `${progress}%` }} />
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => input.current?.click()} disabled={busy} className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-line px-3 font-medium text-hunter hover:border-hunter disabled:opacity-50">
              {value ? <RefreshCw className="h-4 w-4" aria-hidden="true" /> : <UploadCloud className="h-4 w-4" aria-hidden="true" />}
              {value ? "Replace" : "Upload"}
            </button>
            {value && (
              <button type="button" onClick={() => onChange("")} disabled={busy} className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-line px-3 font-medium text-[#b42318] hover:border-[#b42318] disabled:opacity-50">
                <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove
              </button>
            )}
          </div>
        </div>
        <input
          ref={input}
          type="file"
          accept={ACCEPT.join(",")}
          className="sr-only"
          aria-labelledby={`${id}-label`}
          onChange={(e) => void handle(e.target.files?.[0])}
          tabIndex={-1}
        />
      </div>
      {(msg || error) && (
        <p role="alert" className="mt-1.5 text-sm text-[#b42318]">
          {msg || error}
        </p>
      )}
    </div>
  );
}
