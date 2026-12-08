import Link from "next/link";
import { connection } from "next/server";
import { FileText, ListChecks, MessageSquareQuote, Settings } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/Skeleton";
import { requireAdminPage } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { PAGE_META, PAGE_SLUGS } from "@/lib/content-spec";
import { PageContent } from "@/models/PageContent";
import { Service } from "@/models/Service";
import { Testimonial } from "@/models/Testimonial";
import { SiteSettings } from "@/models/SiteSettings";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  await connection();
  await requireAdminPage();
  let stats = { active: 0, services: 0, testimonials: 0, published: 0 };
  let recent: { label: string; href: string; at: Date }[] = [];
  let dbError = false;
  try {
    await connectDB();
    const [active, services, testimonials, published, pages, settings, lastSvc, lastT] = await Promise.all([
      Service.countDocuments({ isActive: true }),
      Service.countDocuments(),
      Testimonial.countDocuments(),
      Testimonial.countDocuments({ isPublished: true }),
      PageContent.find({}, { slug: 1, updatedAt: 1 }).lean(),
      SiteSettings.findOne({ key: "site" }, { updatedAt: 1 }).lean(),
      Service.findOne({}, { title: 1, updatedAt: 1 }).sort({ updatedAt: -1 }).lean(),
      Testimonial.findOne({}, { customerName: 1, updatedAt: 1 }).sort({ updatedAt: -1 }).lean(),
    ]);
    stats = { active, services, testimonials, published };
    recent = [
      ...pages.map((p) => ({ label: PAGE_META[p.slug as keyof typeof PAGE_META]?.label ?? p.slug, href: `/admin/pages/${p.slug}`, at: p.updatedAt })),
      ...(settings ? [{ label: "Website Settings", href: "/admin/settings", at: settings.updatedAt }] : []),
      ...(lastSvc ? [{ label: `Service: ${lastSvc.title}`, href: "/admin/services", at: lastSvc.updatedAt as Date }] : []),
      ...(lastT ? [{ label: `Testimonial: ${lastT.customerName}`, href: "/admin/testimonials", at: lastT.updatedAt as Date }] : []),
    ]
      .filter((r) => r.at)
      .sort((a, b) => +new Date(b.at) - +new Date(a.at))
      .slice(0, 6);
  } catch {
    dbError = true;
  }

  const cards = [
    { label: "Active services", value: `${stats.active} / ${stats.services}`, href: "/admin/services", Icon: ListChecks },
    { label: "Testimonials (published)", value: `${stats.published} / ${stats.testimonials}`, href: "/admin/testimonials", Icon: MessageSquareQuote },
    { label: "Website pages", value: String(PAGE_SLUGS.length), href: "/admin/pages/home", Icon: FileText },
    { label: "Website settings", value: "Edit", href: "/admin/settings", Icon: Settings },
  ];

  return (
    <>
      <AdminPageHeader title="Dashboard" description="Manage the content, images, services, and testimonials on your website." />
      {dbError && (
        <p role="alert" className="mb-6 rounded-xl border border-[#b42318]/30 bg-[#fef3f2] p-4 text-sm text-[#b42318]">
          The database could not be reached. Check the MONGODB_URI setting.
        </p>
      )}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, href, Icon }) => (
          <li key={label}>
            <Link href={href} className="block h-full rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-gold">
              <Icon className="h-6 w-6 text-gold-deep" aria-hidden="true" />
              <p className="mt-4 font-serif text-3xl text-hunter">{value}</p>
              <p className="mt-1 text-sm text-muted">{label}</p>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
          <h2 className="font-sans text-lg font-semibold">Edit a page</h2>
          <ul className="mt-4 divide-y divide-line">
            {PAGE_SLUGS.map((slug) => (
              <li key={slug} className="flex items-center justify-between py-3">
                <Link href={`/admin/pages/${slug}`} className="font-medium text-hunter hover:underline">{PAGE_META[slug].label}</Link>
                <a href={PAGE_META[slug].path} target="_blank" rel="noopener" className="text-sm text-muted hover:text-hunter">View</a>
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
          <h2 className="font-sans text-lg font-semibold">Recently updated</h2>
          {recent.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No content updates yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {recent.map((r) => (
                <li key={r.label} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <Link href={r.href} className="font-medium text-hunter hover:underline">{r.label}</Link>
                  <time className="shrink-0 text-muted" dateTime={new Date(r.at).toISOString()}>
                    {new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/New_York" }).format(new Date(r.at))}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
