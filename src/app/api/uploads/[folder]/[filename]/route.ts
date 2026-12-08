import { connectDB, isDbConfigured } from "@/lib/mongodb";
import { isValidUploadPath, toBytes } from "@/lib/image-utils";
import { StoredUpload } from "@/models/StoredUpload";

const notFound = () =>
  new Response("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=60", "X-Content-Type-Options": "nosniff" } });

export async function GET(_req: Request, ctx: RouteContext<"/api/uploads/[folder]/[filename]">) {
  const { folder, filename } = await ctx.params;
  // Params are already decoded; the strict whitelist rejects traversal, slashes and encoded input.
  if (!isValidUploadPath(folder, filename) || !isDbConfigured()) return notFound();

  await connectDB();
  const doc = await StoredUpload.findOne({ folder, filename }, { data: 1, mimeType: 1, size: 1 }).lean();
  if (!doc) return notFound();

  const bytes = toBytes(doc.data);
  const CHUNK = 256 * 1024;
  let offset = 0;
  // Stream the body so large images are not limited by buffered response sizes.
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (offset >= bytes.length) return controller.close();
      controller.enqueue(bytes.subarray(offset, offset + CHUNK));
      offset += CHUNK;
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": doc.mimeType,
      "Content-Length": String(bytes.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
      "Content-Disposition": `inline; filename="${filename}"`,
    },
  });
}
