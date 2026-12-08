/** Detects the real image type from file signatures and reads dimensions. */
export type ImageInfo = { mime: string; ext: "jpg" | "png" | "gif" | "webp"; width: number; height: number };

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
export const MAX_DIMENSION = 10000;
export const ALLOWED_FOLDERS = ["products", "gallery", "pages", "misc"] as const;
export type UploadFolder = (typeof ALLOWED_FOLDERS)[number];

export function inspectImage(buf: Buffer): ImageInfo | null {
  if (buf.length < 32) return null;
  // PNG
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return { mime: "image/png", ext: "png", width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  // GIF
  const sig = buf.toString("ascii", 0, 6);
  if (sig === "GIF87a" || sig === "GIF89a") {
    return { mime: "image/gif", ext: "gif", width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
  }
  // WebP
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
    const chunk = buf.toString("ascii", 12, 16);
    if (chunk === "VP8 ") return { mime: "image/webp", ext: "webp", width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
    if (chunk === "VP8L") {
      const b = buf.readUInt32LE(21);
      return { mime: "image/webp", ext: "webp", width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
    }
    if (chunk === "VP8X") return { mime: "image/webp", ext: "webp", width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
    return null;
  }
  // JPEG: walk segments to find SOFn
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) return null;
      const marker = buf[i + 1];
      if (marker === 0xff) {
        i++;
        continue;
      }
      const len = buf.readUInt16BE(i + 2);
      const isSOF = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
      if (isSOF) return { mime: "image/jpeg", ext: "jpg", height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
      i += 2 + len;
    }
    return null;
  }
  return null;
}

export function isValidUploadPath(folder: string, filename: string) {
  return (ALLOWED_FOLDERS as readonly string[]).includes(folder) && /^[a-z0-9-]{8,80}\.(jpg|png|webp|gif)$/.test(filename);
}

/** Uploaded/known image or a placeholder for legacy local paths. */
export const PLACEHOLDER_IMAGE = "/images/placeholder.svg";
export function safeImage(src: string | undefined | null) {
  if (!src) return "";
  if (/^\/api\/uploads\/(pages|gallery|products|misc)\/[a-z0-9-]+\.(jpg|png|webp|gif)$/.test(src)) return src;
  if (/^\/images\/site\/[a-z0-9-]+\.(webp|jpg|png)$/.test(src)) return src;
  if (src.startsWith("https://images.unsplash.com/")) return src;
  return PLACEHOLDER_IMAGE;
}

export const MAX_CHUNK_BYTES = 2 * 1024 * 1024;

/** Normalizes a Buffer or BSON Binary (from lean queries) into exact bytes. */
export function toBytes(value: unknown): Uint8Array {
  if (Buffer.isBuffer(value)) return value;
  const v = value as { buffer?: unknown; value?: () => Uint8Array; sub_type?: number; position?: number };
  if (v && v.buffer instanceof Uint8Array) {
    const len = typeof v.position === "number" ? v.position : v.buffer.length;
    return v.buffer.subarray(0, len);
  }
  if (v && typeof v.value === "function") return v.value();
  if (value instanceof Uint8Array) return value;
  throw new Error("Unsupported binary value");
}
