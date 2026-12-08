/**
 * Creates the administrator from ADMIN_EMAIL / ADMIN_PASSWORD.
 *   npm run create-admin            -> creates if missing
 *   npm run create-admin -- --reset -> also resets the password and signs out all sessions
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { AdminUser } from "../src/models/AdminUser";
import { AdminSession } from "../src/models/AdminSession";

async function main() {
  const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD, AUTH_SECRET } = process.env;
  if (!MONGODB_URI) throw new Error("MONGODB_URI is not set.");
  if (!AUTH_SECRET || AUTH_SECRET.length < 32) throw new Error("AUTH_SECRET must be at least 32 characters.");
  if (!ADMIN_EMAIL || !/^\S+@\S+\.\S+$/.test(ADMIN_EMAIL)) throw new Error("ADMIN_EMAIL must be a valid email.");
  if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters.");

  await mongoose.connect(MONGODB_URI);
  const email = ADMIN_EMAIL.toLowerCase().trim();
  const reset = process.argv.includes("--reset");
  const existing = await AdminUser.findOne({ email });

  if (existing && !reset) {
    console.log(`Admin ${email} already exists. Use "npm run create-admin -- --reset" to change the password.`);
  } else {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    if (existing) {
      existing.passwordHash = passwordHash;
      await existing.save();
      await AdminSession.deleteMany({ adminId: existing._id });
      console.log(`Password reset for ${email}. All existing sessions were signed out.`);
    } else {
      await AdminUser.create({ email, passwordHash, role: "owner" });
      console.log(`Admin ${email} created.`);
    }
  }
  console.log("Tip: remove ADMIN_PASSWORD from your environment after setup.");
  await mongoose.disconnect();
}

main().catch(async (e) => {
  console.error("create-admin failed:", e.message);
  await mongoose.disconnect();
  process.exit(1);
});
