import "server-only";
import { UnauthorizedError } from "@/lib/auth";
import type { ZodError } from "zod";

export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

export function zodToFieldErrors(error: ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export function actionError(err: unknown): ActionResult<never> {
  if (err instanceof UnauthorizedError) return { ok: false, message: err.message };
  const e = err as { code?: number; message?: string };
  if (e?.code === 11000) return { ok: false, message: "That value is already in use. Please choose another." };
  console.error("[admin action]", e?.message);
  return { ok: false, message: "Something went wrong while saving. Please try again." };
}
