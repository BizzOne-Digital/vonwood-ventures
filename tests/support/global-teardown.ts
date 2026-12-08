/**
 * Restores approved launch content in the LOCAL test database after the e2e run,
 * because admin tests intentionally edit pages, settings, and images.
 */
import { execSync } from "node:child_process";
import mongoose from "mongoose";

export default async function globalTeardown() {
  const uri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27099/vonwood";
  if (!/127\.0\.0\.1:27099/.test(uri)) return; // never touch a real database
  await mongoose.connect(uri);
  const db = mongoose.connection;
  await Promise.all(["pagecontents", "sitesettings", "storeduploads", "ratelimits"].map((c) => db.collection(c).deleteMany({})));
  await mongoose.disconnect();
  execSync("npm run seed", { stdio: "inherit" });
}
