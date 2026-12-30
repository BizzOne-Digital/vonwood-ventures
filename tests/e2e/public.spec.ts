import { expect, test } from "@playwright/test";

const PAGES = [
  { path: "/", h1: /Maryland Notary, Document & Rental Property Services/ },
  { path: "/about", h1: /About Us/ },
  { path: "/document-concierge", h1: /Document Concierge Services/ },
  { path: "/residential-services", h1: /Residential Services/ },
  { path: "/contact", h1: /Contact Us/ },
];

test.describe("public pages", () => {
  for (const p of PAGES) {
    test(`${p.path} renders without console errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      page.on("pageerror", (e) => errors.push(e.message));
      const res = await page.goto(p.path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveText(p.h1);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator('a[href^="tel:"]').first()).toBeVisible();
      await expect(page.locator('a[href^="mailto:signings@vonwoodventuresllc.com"]').first()).toBeVisible();
      await page.waitForLoadState("networkidle");
      expect(errors, errors.join("\n")).toEqual([]);
    });
  }

  test("header navigation reaches every page and marks it active", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    for (const [label, path] of [
      ["About Us", "/about"],
      ["Document Concierge", "/document-concierge"],
      ["Residential Services", "/residential-services"],
      ["Contact", "/contact"],
      ["Home", "/"],
    ]) {
      await nav.getByRole("link", { name: label, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${path === "/" ? "/$" : path}`));
      await expect(nav.getByRole("link", { name: label, exact: true })).toHaveAttribute("aria-current", "page");
    }
  });

  test("hero buttons work", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Explore Our Services" }).click();
    await expect(page.locator("#services")).toBeInViewport();
    await page.locator("#hero-heading").scrollIntoViewIfNeeded();
    await page.getByRole("main").getByRole("link", { name: "Request an Appointment" }).first().click();
    await expect(page).toHaveURL(/\/contact#appointment/);
    await expect(page.locator("#appointment")).toBeVisible();
  });

  test("social links open the business profiles in a new tab", async ({ page }) => {
    await page.goto("/contact");
    const fb = page.locator('main a[aria-label^="Facebook"]');
    await expect(fb).toHaveAttribute("href", "https://www.facebook.com/vonwoodventures/");
    await expect(page.getByRole("contentinfo").getByRole("link", { name: /Instagram: @vonwoodventures/ })).toBeVisible();
    await expect(fb).toHaveAttribute("target", "_blank");
    await expect(page.locator('main a[aria-label^="Instagram"]')).toHaveAttribute("href", /instagram\.com\/vonwoodventures/);
    await page.goto("/");
    await expect(page.getByText("Licensed Real Estate Professional", { exact: true })).toHaveCount(0);
  });

  test("service cards link to a preselected appointment form", async ({ page }) => {
    await page.goto("/document-concierge");
    await expect(page.locator("main ul article h3")).toHaveCount(6);
    await page.getByRole("link", { name: "Request this service: Loan Signing Support" }).click();
    await expect(page).toHaveURL(/service=loan-signing/);
    await expect(page.locator("#service")).toHaveValue("loan-signing");
  });

  test("round 2 revisions are in place", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: /^View Document Services/ })).toHaveAttribute("href", "/document-concierge");
    await expect(page.getByRole("link", { name: /^View Rental Property Services/ })).toHaveAttribute("href", "/residential-services");

    await page.goto("/document-concierge");
    await expect(page.getByRole("heading", { name: "What Is Apostille Assistance?" })).toBeVisible();
    await page.getByRole("link", { name: "Request a Loan Signing" }).click();
    await expect(page.locator("#service")).toHaveValue("loan-signing");

    await page.goto("/residential-services");
    await expect(page.locator("main a").filter({ hasText: "Request a Property Consultation" }).first()).toBeVisible();
    for (const t of ["Tenant Placement", "Rent Collection", "Vendor Coordination"]) {
      await expect(page.locator("section[aria-labelledby=highlights-heading] h3", { hasText: t })).toBeVisible();
    }
    await page.getByRole("link", { name: "Request a property consultation: Rent Collection" }).click();
    await expect(page.locator("#service")).toHaveValue("rent-collection");
  });

  test("mobile footer does not repeat the service links", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.getByRole("contentinfo").getByRole("link", { name: "Document Concierge Services" })).toBeHidden();
  });

  test("invalid service in the URL is ignored", async ({ page }) => {
    await page.goto("/contact?service=evil%22%3E#appointment");
    await expect(page.locator("#service")).toHaveValue("");
  });

  test("no street address and no prices are displayed", async ({ page }) => {
    for (const p of PAGES) {
      await page.goto(p.path);
      const text = await page.locator("body").innerText();
      expect(text).not.toMatch(/\$\s?\d/);
      expect(text).not.toMatch(/\d+\s+\w+\s+(Street|St\.|Avenue|Ave\.|Road|Rd\.)\b/i);
    }
  });

  test("testimonials section is hidden when none are published", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("region", { name: "Client testimonials" })).toHaveCount(0);
  });

  test("SEO basics", async ({ page, request }) => {
    await page.goto("/document-concierge");
    await expect(page).toHaveTitle(/Document Concierge/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/document-concierge$/);
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
    const ld = await page.locator('script[type="application/ld+json"]').textContent();
    expect(JSON.parse(ld!)).toMatchObject({ "@type": "ProfessionalService", areaServed: { name: "Maryland" } });
    expect(ld).not.toMatch(/streetAddress/);
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap.match(/<loc>/g)?.length).toBe(5);
  });
});

test.describe("responsive", () => {
  for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const p of PAGES) {
        await page.goto(p.path);
        await page.waitForLoadState("networkidle");
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, `${p.path} overflows by ${overflow}px`).toBeLessThanOrEqual(0);
      }
    });
  }

  test("mobile menu opens, locks scroll, navigates, and closes", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await expect(dialog).toBeVisible();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
    await dialog.getByRole("link", { name: "Residential Services" }).click();
    await expect(page).toHaveURL(/residential-services/);
    await expect(dialog).toBeHidden();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
  });

  test("touch targets on mobile are at least 44px", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/contact");
    await page.waitForLoadState("networkidle");
    for (const sel of ["#service", "#fullName", "#email", "#phone", 'button[type="submit"]', 'button[aria-label="Open menu"]']) {
      await page.locator(sel).scrollIntoViewIfNeeded();
      await expect(page.locator(sel)).toBeVisible();
      const box = await page.locator(sel).boundingBox();
      expect(box!.height, sel).toBeGreaterThanOrEqual(44);
    }
  });
});
