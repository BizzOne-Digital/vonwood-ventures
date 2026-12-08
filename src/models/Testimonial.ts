import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const TestimonialSchema = new Schema(
  {
    customerName: { type: String, required: true, trim: true, maxlength: 80 },
    content: { type: String, required: true, trim: true, maxlength: 900 },
    serviceCategory: { type: String, default: "", maxlength: 90 },
    image: { type: String, default: "" },
    isPublished: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);
TestimonialSchema.index({ isPublished: 1, displayOrder: 1 });

export type TestimonialDoc = InferSchemaType<typeof TestimonialSchema>;
export const Testimonial: Model<TestimonialDoc> =
  models.Testimonial ?? model<TestimonialDoc>("Testimonial", TestimonialSchema);
