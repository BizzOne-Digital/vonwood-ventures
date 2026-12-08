import { expect, test, type Page } from "@playwright/test";

const EMAIL = process.env.ADMIN_EMAIL ?? "admin@example.test";
const PASSWORD = process.env.ADMIN_PASSWORD ?? "Local-Test-Password-2026";

async function login(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard", level: 1 })).toBeVisible({ timeout: 20_000 });
}

test.describe.configure({ mode: "serial" });

test("unauthenticated visitors are redirected and APIs refuse access", async ({ page, request, baseURL }) => {
  await page.goto("/admin/services");
  await expect(page).toHaveURL(/\/admin\/login$/);
  const res = await request.post("/api/upload", { headers: { Origin: baseURL! }, multipart: { folder: "pages", file: { name: "a.png", mimeType: "image/png", buffer: Buffer.from("x") } } });
  expect(res.status()).toBe(401);
});

test("invalid credentials are rejected", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill("wrong-password-123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Incorrect email or password.")).toBeVisible({ timeout: 15_000 });
});

test("edit homepage text and see it live without a rebuild", async ({ page }) => {
  await login(page);
  await page.goto("/admin/pages/home");
  await page.getByText("Hero", { exact: true }).click();
  const field = page.getByLabel("Heading (highlighted part)");
  await field.fill("Residential Services Today");
  await page.getByRole("button", { name: "Save changes" }).first().click();
  await expect(page.getByText("Page saved. Changes are live.")).toBeVisible();

  const pub = await page.context().newPage();
  await pub.goto("/");
  await expect(pub.locator("h1")).toContainText("Residential Services Today");

  await field.fill("Residential Services");
  await page.getByRole("button", { name: "Save changes" }).first().click();
  await expect(page.getByText("All changes saved.").first()).toBeVisible();
  await pub.reload();
  await expect(pub.locator("h1")).not.toContainText("Today");
});

test("validation blocks empty required fields", async ({ page }) => {
  await login(page);
  await page.goto("/admin/pages/about");
  await page.getByText("Hero banner", { exact: true }).click();
  await page.getByLabel("Heading").first().fill("");
  await page.getByRole("button", { name: "Save changes" }).first().click();
  await expect(page.getByText("This field is required.")).toBeVisible();
});

test("image upload: rejects invalid files, chunks large ones, and replaces safely", async ({ page, request }) => {
  await login(page);
  await page.goto("/admin/pages/home");
  await page.getByText("Hero", { exact: true }).click();
  const fileInput = page.locator('input[type="file"]').first();

  await fileInput.setInputFiles("tests/fixtures/too-big.png");
  await expect(page.getByText(/The maximum is 8 MB/)).toBeVisible();

  // Large file -> chunked upload path
  const uploads: string[] = [];
  page.on("request", (r) => r.url().endsWith("/api/upload") && uploads.push(r.url()));
  await fileInput.setInputFiles("tests/fixtures/large.png");
  await expect(page.getByText(/Uploaded: 1600 × 1200px/)).toBeVisible({ timeout: 30_000 });
  expect(uploads.length).toBeGreaterThan(1);

  await page.getByRole("button", { name: "Save changes" }).first().click();
  await expect(page.getByText("Page saved. Changes are live.")).toBeVisible();

  const pub = await page.context().newPage();
  await pub.goto("/");
  const src = await pub.locator("section[aria-labelledby=hero-heading] img").first().getAttribute("src");
  expect(src).toContain("%2Fapi%2Fuploads%2Fpages%2F");
  const url = decodeURIComponent(src!.match(/url=([^&]+)/)![1]);
  const img = await request.get(url);
  expect(img.status()).toBe(200);
  expect(img.headers()["content-type"]).toBe("image/png");
  expect(img.headers()["cache-control"]).toContain("immutable");
  expect(img.headers()["x-content-type-options"]).toBe("nosniff");
  expect((await img.body()).length).toBeGreaterThan(4 * 1024 * 1024);

  // Replace with a small image; the old one is removed only after the save succeeds.
  await fileInput.setInputFiles("tests/fixtures/small.png");
  await expect(page.getByText(/Uploaded: 400 × 300px/)).toBeVisible();
  expect((await request.get(url)).status()).toBe(200);
  await page.getByRole("button", { name: "Save changes" }).first().click();
  await expect(page.getByText("All changes saved.").first()).toBeVisible();
  await expect.poll(async () => (await request.get(url)).status()).toBe(404);

  // Fake file signature rejected by the server
  const res = await page.request.post("/api/upload", {
    headers: { Origin: new URL(page.url()).origin },
    multipart: { folder: "pages", file: { name: "fake.png", mimeType: "image/png", buffer: Buffer.from("not an image at all, just text pretending".repeat(5)) } },
  });
  expect(res.status()).toBe(415);
  const badFolder = await page.request.post("/api/upload", {
    headers: { Origin: new URL(page.url()).origin },
    multipart: { folder: "../etc", file: { name: "a.png", mimeType: "image/png", buffer: Buffer.alloc(10) } },
  });
  expect(badFolder.status()).toBe(400);
});

test("services CRUD updates the public page and the appointment form", async ({ page }) => {
  await login(page);
  await page.goto("/admin/services");
  const section = page.locator("section", { has: page.getByRole("heading", { name: "Residential Services" }) });
  await section.getByRole("button", { name: "Add service" }).click();
  await page.getByLabel("Title").fill("Move-Out Coordination");
  await page.getByLabel("Description").fill("Support with coordinating move-out walkthroughs and turnover tasks.");
  await page.getByRole("button", { name: "Save service" }).click();
  await expect(page.getByText("Service created.")).toBeVisible();

  const pub = await page.context().newPage();
  await pub.goto("/residential-services");
  await expect(pub.getByRole("heading", { name: "Move-Out Coordination" })).toBeVisible();
  await pub.goto("/contact?service=move-out-coordination#appointment");
  await expect(pub.locator("#service")).toHaveValue("move-out-coordination");

  // Hide
  const row = page.locator("li", { hasText: "Move-Out Coordination" });
  await row.getByRole("button", { name: "Hide from website" }).click();
  await expect(page.getByText("Service hidden from the website.")).toBeVisible();
  await pub.goto("/residential-services");
  await expect(pub.getByRole("heading", { name: "Move-Out Coordination" })).toHaveCount(0);

  // Delete with confirmation
  await row.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("Service deleted.")).toBeVisible();
  await expect(page.locator("li", { hasText: "Move-Out Coordination" })).toHaveCount(0);
});

test("testimonials only appear when published", async ({ page }) => {
  await login(page);
  await page.goto("/admin/testimonials");
  await page.getByRole("button", { name: "Add testimonial" }).click();
  await page.getByLabel("Customer name").fill("Test Client");
  await page.getByLabel("Review text").fill("This is a test review used only by automated tests.");
  await page.getByRole("button", { name: "Save testimonial" }).click();
  await expect(page.getByText("Testimonial added.")).toBeVisible();

  const pub = await page.context().newPage();
  await pub.goto("/");
  await expect(pub.getByText("This is a test review")).toHaveCount(0);

  await page.getByRole("button", { name: "Edit" }).first().click();
  await page.getByLabel("Published on the website").check();
  await page.getByRole("button", { name: "Save testimonial" }).click();
  await expect(page.getByText("Testimonial updated.")).toBeVisible();
  await pub.reload();
  await expect(pub.getByText("This is a test review")).toBeVisible();

  await page.getByRole("button", { name: "Delete" }).first().click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("Testimonial deleted.")).toBeVisible();
  await pub.reload();
  await expect(pub.getByText("This is a test review")).toHaveCount(0);
});

test("website settings update the header and footer", async ({ page }) => {
  await login(page);
  await page.goto("/admin/settings");
  await page.getByText("Header appointment button", { exact: true }).click();
  await page.getByLabel("Button text").first().fill("Book a Visit");
  await page.getByRole("button", { name: "Save changes" }).first().click();
  await expect(page.getByText("Website settings saved.")).toBeVisible();
  const pub = await page.context().newPage();
  await pub.goto("/about");
  await expect(pub.getByRole("banner").getByRole("link", { name: "Book a Visit" })).toBeVisible();
  await page.getByLabel("Button text").first().fill("Request an Appointment");
  await page.getByRole("button", { name: "Save changes" }).first().click();
  await expect(page.getByText("Website settings saved.").nth(1)).toBeVisible();
  await pub.reload();
  await expect(pub.getByRole("banner").getByRole("link", { name: "Request an Appointment" })).toBeVisible();
});

test("logout ends the session", async ({ page }) => {
  await login(page);
  await page.getByRole("button", { name: "Logout" }).first().click();
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
});
