import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

const MAIL = join(process.cwd(), "tests", ".mail");
const mailCount = () => readdirSync(MAIL).length;

test("shows inline validation and keeps the request unsent", async ({ page }) => {
  await page.goto("/contact#appointment");
  const before = mailCount();
  await page.getByRole("button", { name: "Submit Request" }).click();
  await expect(page.getByText("Please select a service.")).toBeVisible();
  await expect(page.getByText("Please enter your full name.")).toBeVisible();
  await expect(page.getByText("Please enter a valid email address.")).toBeVisible();
  await expect(page.getByText("Please enter a valid phone number.")).toBeVisible();
  await page.locator("#email").fill("not-an-email");
  await page.locator("#phone").fill("12");
  await page.locator("#fullName").click();
  await expect(page.locator("#email")).toHaveAttribute("aria-invalid", "true");
  expect(mailCount()).toBe(before);
});

test("submits a valid request and delivers the email", async ({ page }) => {
  await page.goto("/contact?service=rent-collection#appointment");
  const before = mailCount();
  await expect(page.locator("#service")).toHaveValue("rent-collection");
  await page.locator("#fullName").fill("Playwright Tester");
  await page.locator("#email").fill("pw@example.com");
  await page.locator("#phone").fill("410-555-0199");
  await page.locator("#details").fill("Prefer mornings.");
  const submit = page.getByRole("button", { name: "Submit Request" });
  await submit.click();
  await expect(page.getByRole("status")).toContainText("Thank you for your appointment request!", { timeout: 15_000 });
  await expect.poll(mailCount).toBe(before + 1);
  const newest = readdirSync(MAIL).sort().at(-1)!;
  const raw = JSON.parse(readFileSync(join(MAIL, newest), "utf8")).raw as string;
  expect(raw).toContain("Reply-To: Playwright Tester <pw@example.com>");
  expect(raw).toContain("Rent Collection");
  expect(raw).toContain("Residential Services");
  // Form resets after "Submit another request"
  await page.getByRole("button", { name: "Submit another request" }).click();
  await expect(page.locator("#fullName")).toHaveValue("");
});

test("honeypot submissions are not emailed", async ({ request, baseURL }) => {
  const before = mailCount();
  const res = await request.post("/api/appointment", {
    headers: { Origin: baseURL! },
    data: { service: "mobile-notary", fullName: "Bot", email: "b@example.com", phone: "4105550100", company: "spam" },
  });
  expect(res.status()).toBe(200);
  await new Promise((r) => setTimeout(r, 500));
  expect(mailCount()).toBe(before);
});
