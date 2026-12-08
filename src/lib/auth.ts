import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { connectDB } from "./mongodb";
import { AdminSession } from "@/models/AdminSession";
import { AdminUser } from "@/models/AdminUser";

export const SESSION_COOKIE = process.env.NODE_ENV === "production" ? "__Host-vw_admin" : "vw_admin";
const SESSION_HOURS = 12;

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set to at least 32 characters.");
  return s;
}

export function hashToken(token: string) {
  return createHmac("sha256", secret()).update(token).digest("hex");
}

export async function createSession(adminId: string) {
  await connection();
  await connectDB();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 3600 * 1000);
  await AdminSession.create({ adminId, tokenHash: hashToken(token), expiresAt });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export type AdminIdentity = { id: string; email: string; role: string };

/** Validates the session cookie against the database. Never cached. */
export async function getAdmin(): Promise<AdminIdentity | null> {
  await connection();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  try {
    await connectDB();
    const session = await AdminSession.findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } }, { adminId: 1 }).lean();
    if (!session) return null;
    const admin = await AdminUser.findById(session.adminId, { email: 1, role: 1 }).lean();
    if (!admin) return null;
    return { id: String(admin._id), email: admin.email, role: admin.role ?? "owner" };
  } catch {
    return null;
  }
}

/** For admin pages: redirect to login when not authenticated. */
export async function requireAdminPage() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export class UnauthorizedError extends Error {
  constructor() {
    super("Your session has expired. Please sign in again.");
  }
}

/** For Server Actions and Route Handlers: throws when not authenticated. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) throw new UnauthorizedError();
  return admin;
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    try {
      await connectDB();
      await AdminSession.deleteOne({ tokenHash: hashToken(token) });
    } catch {
      /* ignore */
    }
  }
  store.delete(SESSION_COOKIE);
}
