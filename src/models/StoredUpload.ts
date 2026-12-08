import { Schema, model, models, type Model, Types } from "mongoose";

/** Image binaries stored in MongoDB so they persist across Vercel deployments. */
const StoredUploadSchema = new Schema(
  {
    folder: { type: String, required: true, enum: ["products", "gallery", "pages", "misc"] },
    filename: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    width: { type: Number },
    height: { type: Number },
    data: { type: Buffer, required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "AdminUser" },
  },
  { timestamps: true }
);
StoredUploadSchema.index({ folder: 1, filename: 1 }, { unique: true });

export type StoredUploadDoc = {
  _id: Types.ObjectId;
  folder: string;
  filename: string;
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  data: Buffer;
  uploadedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};
export const StoredUpload: Model<StoredUploadDoc> =
  models.StoredUpload ?? model<StoredUploadDoc>("StoredUpload", StoredUploadSchema);
