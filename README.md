# VonWood Ventures LLC — Website & Admin Portal

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · MongoDB/Mongoose · Nodemailer · Motion

Five public pages, an appointment request form that sends SMTP email, and an admin portal for editing every page, service, testimonial, image, and site setting without a redeploy.

| Public page | Route |
|---|---|
| Home | `/` |
| About Us | `/about` |
| Document Concierge Services | `/document-concierge` |
| Residential Services | `/residential-services` |
| Contact + appointment form | `/contact` (`/contact#appointment`, `/contact?service=<slug>#appointment`) |

Admin: `/admin/login` → `/admin`.

---

## 1. Local setup

```bash
npm install
cp .env.example .env.local      # fill in values (see section 3)
npm run seed                    # idempotent: never overwrites client edits
npm run create-admin            # creates ADMIN_EMAIL with ADMIN_PASSWORD
npm run dev
```

## 2. Scripts

| Script | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Develop, build, serve |
| `npm run typecheck` / `lint` | TypeScript and ESLint |
| `npm run seed` | Inserts the 5 pages, 12 services, and settings if missing; syncs indexes (TTL included) |
| `npm run create-admin` | Creates the admin. `npm run create-admin -- --reset` resets the password and signs out all sessions |
| `npm run test:unit` | Unit tests (image signature checks, path safety, escaping, content schemas) |
| `npm test` | Playwright end-to-end suite (see section 8) |

## 3. Environment variables

| Variable | Required | Notes |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB Atlas connection string |
| `AUTH_SECRET` | Yes | 32+ random characters: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Setup only | Used by `create-admin`. Password 12+ characters. Remove the password from Vercel after setup |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_SECURE` | Yes | Mail provider SMTP (for example Microsoft 365, Google Workspace, or a transactional provider) |
| `FROM_EMAIL` | Yes | An address the SMTP account is allowed to send from. The visitor's email is used only as Reply-To |
| `APPOINTMENT_TO_EMAIL` | No | Defaults to `signings@vonwoodventuresllc.com` |
| `NEXT_PUBLIC_SITE_URL` | Yes | `https://vonwoodventuresllc.com` in production |
| `ALLOW_INDEXING` | No | Leave `false` for previews. Set `true` on production **only after written client approval** |

Without SMTP configured, the form returns a clear "temporarily unavailable, please call" error. It never fakes success.

## 4. Deploying to Vercel

1. Create a MongoDB Atlas cluster and database user. Add `0.0.0.0/0` (or Vercel's IPs) to Network Access.
2. Import the repo into Vercel. Add all environment variables for **Preview** and **Production** (`ALLOW_INDEXING=false` for both until approval).
3. Run `npm run seed` and `npm run create-admin` once against the Atlas URI (locally with `.env.local` pointing to Atlas).
4. Deploy. Share the preview URL with the client. Optional: enable Vercel Deployment Protection for the preview.
5. **After written approval:** add `vonwoodventuresllc.com` and `www` in Vercel → Domains, set the primary domain and redirect, set `ALLOW_INDEXING=true` on Production, and redeploy.
   - At the DNS provider, change **only** the A/CNAME records Vercel asks for. **Do not change MX, SPF (TXT), DKIM, DMARC, or other email records.**
   - Confirm SSL is active, submit a test appointment request, and confirm admin login.

## 5. How content and caching work

- Public pages are prerendered and their MongoDB reads are cached with `"use cache"` + `cacheTag` (`site-settings`, `page-*`, `services`, `testimonials`).
- Every admin save is a Server Action that validates input on the server, writes to MongoDB, calls `updateTag(...)` and `revalidatePath(...)`, and the change is live on the next page load. No rebuild is needed.
- If the database is unreachable, pages fall back to the approved launch content for a short cache window instead of crashing.
- Admin pages, auth, uploads, and appointment submissions are never publicly cached.

## 6. Images (stored in MongoDB, Vercel-safe)

- Uploads go to `POST /api/upload` (admin session plus same-origin required). Files are checked by **real file signature** and dimensions (JPEG/PNG/WebP/GIF, ≤ 8 MB, ≤ 10,000 px).
- Files over ~1.8 MB upload automatically in 1.5 MB chunks (kept under Vercel's 4.5 MB request limit), reassembled and validated on the server. Temporary chunks expire after one hour.
- Served from `GET /api/uploads/<folder>/<file>` as a stream, with `immutable` caching and `nosniff`. Traversal and malformed names return 404.
- Replacing an image: the old file is deleted **only after** the new content is saved and only if nothing else references it. Unsaved uploads older than 24 hours are cleaned up automatically.

### Recommended image sizes

| Image | Size |
|---|---|
| Logo (transparent PNG) | 600 × 300 |
| Homepage hero, desktop / mobile | 2400 × 1200 / 1080 × 1600 |
| Founder headshot | 1200 × 1500 |
| Division cards (Document Concierge, Residential) | 1200 × 1000 |
| Homepage About image | 1400 × 1100 |
| Homepage CTA (keys and documents) | 1600 × 800 |
| About / Contact page hero | 2400 × 900 |
| Document Concierge / Residential page hero | 2400 × 1000 |
| Service images (optional) | 1200 × 900 |
| Residential support photo | 1400 × 1000 |
| Social sharing image | 1200 × 630 |

Launch images come from the client image pack and live in `public/images/site/` (AI-generated, illustrative). They are not shown as the founder, staff, or managed properties. Until a headshot is uploaded, the About page shows a gold monogram. The source zip is kept in `assets/` (git-ignored, not publicly served).

- `08-homepage-about.webp` was cropped from the pack's alternate empty-office image, because the pack's photo shows a woman leading a meeting next to the founder bio, which would imply she is Sharvon.
- The pack's mobile hero (`05`) is not used because it contains the unapproved conceptual logo. The desktop hero is used on mobile until an approved version is uploaded.
- For a database seeded before the image pack, run `npm run apply-images` once, then redeploy. It replaces only fields still holding the old placeholder URLs and never touches client uploads.

## 7. Admin usage guide (for the client)

1. Go to `/admin/login` and sign in. Sessions last 12 hours; **Logout** is in the sidebar.
2. **Homepage / About / Document Concierge / Residential Services / Contact Page:** open a section, edit the text, upload or replace images, then click **Save changes**. "All changes saved." confirms it is live. Use **View live page** to check.
   - *How It Works* and the two division cards are edited on the Homepage and reused on other pages.
   - Blank lines in long text fields create new paragraphs.
3. **Manage Services:** add, edit, reorder (arrows), hide/show (eye icon), or delete services. Visible services appear on their service page and in the appointment form dropdown automatically.
4. **Testimonials:** add only genuine reviews you have permission to publish. The homepage section appears once at least one is **Published**.
5. **Website Settings:** business name, logo, favicon, sharing image, phone, email, service area, social links, header button, footer text, and each page's SEO title and description.
6. Leaving a page with unsaved edits shows a warning.

## 8. Testing

```bash
npx tsx tests/support/local-services.ts   # terminal 1: in-memory MongoDB (27099) + SMTP catcher (2525)
# .env.local: MONGODB_URI=mongodb://127.0.0.1:27099/vonwood, SMTP_HOST=127.0.0.1, SMTP_PORT=2525, SMTP_SECURE=false
npm run seed && npm run create-admin && npm run build
npm test                                  # starts `next start -p 3123` automatically
```

The suite covers all 5 pages (console errors, heading structure, nav, CTAs, social/phone/email links, SEO, JSON-LD, sitemap); no horizontal overflow at 320–1920 px; the mobile drawer and touch targets; form validation, valid submission with email delivery and Reply-To, service preselection, and the honeypot; admin redirects, unauthorized APIs, invalid and valid login, logout, page editing live without a rebuild, validation errors, uploads (oversize rejection, fake signature rejection, chunked large upload, streamed delivery, safe replacement and cleanup), service CRUD and visibility, testimonial publishing, and settings. The teardown restores launch content in the **local** test database only.

## 9. Security summary

bcrypt (cost 12) password hashing · 256-bit random session tokens stored as HMAC hashes · HttpOnly, `Secure`, `__Host-` cookies in production · 12-hour expiry with a TTL index and server-side revocation on logout · session checked in the database on every admin page, Server Action, and upload (the proxy is only a convenience redirect) · login rate limiting (failed attempts only) · origin checks on route handlers (Server Actions have built-in origin checks) · Zod validation on client and server · strict field whitelists (no HTML/CSS/script injection) · escaped HTML emails and header-injection-safe sender fields · secrets never sent to the client or stored in content.
