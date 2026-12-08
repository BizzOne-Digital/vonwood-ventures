import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const AdminSessionSchema = new Schema(
  {
    adminId: { type: Schema.Types.ObjectId, ref: "AdminUser", required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);
// MongoDB removes expired sessions automatically.
AdminSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type AdminSessionDoc = InferSchemaType<typeof AdminSessionSchema>;
export const AdminSession: Model<AdminSessionDoc> =
  models.AdminSession ?? model<AdminSessionDoc>("AdminSession", AdminSessionSchema);
