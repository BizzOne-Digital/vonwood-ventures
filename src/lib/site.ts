export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://vonwoodventuresllc.com").replace(/\/$/, "");
/** Indexing is only enabled on the approved production deployment (set ALLOW_INDEXING=true after client sign-off). */
export const ALLOW_INDEXING = process.env.ALLOW_INDEXING === "true";
