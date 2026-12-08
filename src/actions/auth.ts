"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { createSession, destroySession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { isRateLimited, rateLimit } from "@/lib/rate-limit";
import { clientKey } from "@/lib/request";
import { loginSchema } from "@/lib/validations";
import { AdminUser } from "@/models/AdminUser";

// Constant hash used to keep timing similar when the email does not exist.
const DUMMY_HASH = "$2b$12$XhBuKi6fnypBAh5QPBDtmOnGBSi.I36z6nY5yDQKM/2aGIuQAX7EW";

export async function loginAction(_prev: { error?: string } | undefined, formData: FormData): Promise<{ error?: string }> {
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: "Enter a valid email and password." };

  const ip = await clientKey();
  // Only failed attempts count toward the limits (10 per IP, 5 per account, per 15 minutes).
  const [ipBlocked, emailBlocked] = await Promise.all([
    isRateLimited("login-ip", ip, 10, 900),
    isRateLimited("login-email", parsed.data.email, 5, 900),
  ]);
  if (ipBlocked || emailBlocked) return { error: "Too many sign-in attempts. Please wait 15 minutes and try again." };

  try {
    await connectDB();
  } catch {
    return { error: "The database is not available. Please check the MONGODB_URI configuration." };
  }
  const user = await AdminUser.findOne({ email: parsed.data.email }).select("+passwordHash").lean();
  const valid = await bcrypt.compare(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) {
    await Promise.all([rateLimit("login-ip", ip, 10, 900), rateLimit("login-email", parsed.data.email, 5, 900)]);
    return { error: "Incorrect email or password." };
  }

  await createSession(String(user._id));
  redirect("/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}
