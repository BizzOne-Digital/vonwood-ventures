import { Schema, model, models, type Model, Types } from "mongoose";

/** Temporary chunks for large uploads. Expire automatically after 1 hour. */
const UploadChunkSchema = new Schema({
  uploadId: { type: String, required: true },
  adminId: { type: Schema.Types.ObjectId, ref: "AdminUser", required: true },
  index: { type: Number, required: true },
  total: { type: Number, required: true },
  totalSize: { type: Number, required: true },
  folder: { type: String, required: true },
  data: { type: Buffer, required: true },
  createdAt: { type: Date, default: Date.now, expires: 3600 },
});
UploadChunkSchema.index({ uploadId: 1, index: 1 }, { unique: true });

export type UploadChunkDoc = {
  uploadId: string;
  adminId: Types.ObjectId;
  index: number;
  total: number;
  totalSize: number;
  folder: string;
  data: Buffer;
  createdAt: Date;
};
export const UploadChunk: Model<UploadChunkDoc> =
  models.UploadChunk ?? model<UploadChunkDoc>("UploadChunk", UploadChunkSchema);
