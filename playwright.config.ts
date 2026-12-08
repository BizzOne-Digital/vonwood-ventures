import { readFileSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Admin, appointment, and teardown tests modify data. Only allow them against the local test database.
const envUri = process.env.MONGODB_URI ?? (() => {
  try {
    return /^MONGODB_URI=(.*)$/m.exec(readFileSync(".env.local", "utf8"))?.[1] ?? "";
  } catch {
    return "";
  }
})();
const LOCAL_DB = /127\.0\.0\.1:27099/.test(envUri);

const PORT = Number(process.env.PW_PORT ?? 3123);

export default defineConfig({
  testDir: "./tests/e2e",
  // Against a real database, run only the read-only public tests.
  testIgnore: LOCAL_DB ? [] : ["**/admin.spec.ts", "**/appointment.spec.ts"],
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  globalTeardown: LOCAL_DB ? "./tests/support/global-teardown.ts" : undefined,
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
