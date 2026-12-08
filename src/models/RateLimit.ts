import { Schema, model, models, type Model } from "mongoose";

/** Fixed-window rate-limit counters shared across serverless instances. */
const RateLimitSchema = new Schema({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true },
});
RateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type RateLimitDoc = { key: string; count: number; expiresAt: Date };
export const RateLimit: Model<RateLimitDoc> = models.RateLimit ?? model<RateLimitDoc>("RateLimit", RateLimitSchema);
