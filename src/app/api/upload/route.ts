import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin, UnauthorizedError } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { isSameOrigin } from "@/lib/request";
import { rateLimit } from "@/lib/rate-limit";
import { ALLOWED_FOLDERS, MAX_CHUNK_BYTES, toBytes, inspectImage, MAX_DIMENSION, MAX_UPLOAD_BYTES, type UploadFolder } from "@/lib/image-utils";
import { StoredUpload } from "@/models/StoredUpload";
import { UploadChunk } from "@/models/UploadChunk";


const fail = (status: number, message: string) =>
  NextResponse.json({ success: false, message }, { status, headers: { "Cache-Control": "no-store" } });

async function finalize(buf: Buffer, folder: UploadFolder, adminId: string) {
  if (buf.length > MAX_UPLOAD_BYTES) return fail(413, "Images must be 8 MB or smaller.");
  const info = inspectImage(buf);
  if (!info) return fail(415, "Unsupported file. Upload a JPEG, PNG, WebP, or GIF image.");
  if (info.width < 16 || info.height < 16 || info.width > MAX_DIMENSION || info.height > MAX_DIMENSION) {
    return fail(422, `Image dimensions must be between 16 and ${MAX_DIMENSION}px.`);
  }
  const filename = `${Date.now().toString(36)}-${randomBytes(8).toString("hex")}.${info.ext}`;
  await StoredUpload.create({
    folder,
    filename,
    mimeType: info.mime,
    size: buf.length,
    width: info.width,
    height: info.height,
    data: buf,
    uploadedBy: adminId,
  });
  return NextResponse.json(
    { success: true, url: `/api/uploads/${folder}/${filename}`, filename, size: buf.length, folder, width: info.width, height: info.height },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  let admin;
  try {
    if (!(await isSameOrigin())) return fail(403, "Request blocked.");
    admin = await requireAdmin();
  } catch (err) {
    return fail(401, err instanceof UnauthorizedError ? err.message : "Unauthorized.");
  }

  const limit = await rateLimit("upload", admin.id, 300, 3600);
  if (!limit.ok) return fail(429, "Too many uploads. Please wait and try again.");

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, "Invalid upload.");
  }

  const folder = String(form.get("folder") ?? "");
  if (!(ALLOWED_FOLDERS as readonly string[]).includes(folder)) return fail(400, "Invalid upload folder.");
  const file = form.get("file");
  if (!(file instanceof Blob)) return fail(400, "No file received.");

  await connectDB();

  /* ----- single request ----- */
  const uploadId = form.get("uploadId");
  if (!uploadId) {
    if (file.size > MAX_CHUNK_BYTES + 1024) return fail(413, "File too large for a single request. Please retry.");
    return finalize(Buffer.from(await file.arrayBuffer()), folder as UploadFolder, admin.id);
  }

  /* ----- chunked fallback ----- */
  const id = String(uploadId);
  const index = Number(form.get("chunkIndex"));
  const total = Number(form.get("totalChunks"));
  const totalSize = Number(form.get("totalSize"));
  if (!/^[a-zA-Z0-9-]{16,64}$/.test(id)) return fail(400, "Invalid upload id.");
  if (!Number.isInteger(total) || total < 1 || total > Math.ceil(MAX_UPLOAD_BYTES / (512 * 1024))) return fail(400, "Invalid chunk count.");
  if (!Number.isInteger(index) || index < 0 || index >= total) return fail(400, "Invalid chunk index.");
  if (!Number.isInteger(totalSize) || totalSize < 1 || totalSize > MAX_UPLOAD_BYTES) return fail(413, "Images must be 8 MB or smaller.");
  if (file.size > MAX_CHUNK_BYTES) return fail(413, "Chunk too large.");

  // Chunks must arrive in order and belong to the same administrator.
  const existing = await UploadChunk.find({ uploadId: id }, { index: 1, adminId: 1, total: 1, totalSize: 1, folder: 1 }).lean();
  if (existing.some((c) => String(c.adminId) !== admin.id || c.total !== total || c.totalSize !== totalSize || c.folder !== folder)) {
    return fail(409, "Upload session mismatch.");
  }
  if (existing.length !== index) return fail(409, "Chunks were received out of order. Please retry the upload.");

  await UploadChunk.create({ uploadId: id, adminId: admin.id, index, total, totalSize, folder, data: Buffer.from(await file.arrayBuffer()) });

  if (index < total - 1) {
    return NextResponse.json({ success: true, received: index + 1, total }, { headers: { "Cache-Control": "no-store" } });
  }

  const chunks = await UploadChunk.find({ uploadId: id }).sort({ index: 1 }).lean();
  await UploadChunk.deleteMany({ uploadId: id });
  if (chunks.length !== total || chunks.some((c, i) => c.index !== i)) return fail(409, "Upload incomplete. Please retry.");
  const buf = Buffer.concat(chunks.map((c) => Buffer.from(toBytes(c.data))));
  if (buf.length !== totalSize) return fail(409, "Upload size mismatch. Please retry.");
  return finalize(buf, folder as UploadFolder, admin.id);
}
