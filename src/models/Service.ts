import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const ServiceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 90 },
    slug: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
    division: { type: String, required: true, enum: ["document-concierge", "residential-services"] },
    description: { type: String, required: true, trim: true, maxlength: 400 },
    image: { type: String, default: "" },
    icon: { type: String, default: "file-text" },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);
ServiceSchema.index({ division: 1, isActive: 1, displayOrder: 1 });

export type ServiceDoc = InferSchemaType<typeof ServiceSchema>;
export const Service: Model<ServiceDoc> = models.Service ?? model<ServiceDoc>("Service", ServiceSchema);
