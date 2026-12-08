import { requireAdminPage } from "@/lib/auth";
import { notFound } from "next/navigation";
import { loadPageForEdit, savePageAction } from "@/actions/pages";
import { listServicesAction } from "@/actions/services";
import { loadSettingsForEdit, saveContactSettingsAction } from "@/actions/settings";
import { ContentEditor } from "@/components/admin/ContentEditor";
import { ServicesManager } from "@/components/admin/ServicesManager";
import { AdminPageHeader } from "@/components/admin/Skeleton";
import { CONTACT_SETTINGS_SPEC, PAGE_META, PAGE_SLUGS, PAGE_SPECS, type PageSlug } from "@/lib/content-spec";

export async function generateMetadata({ params }: PageProps<"/admin/pages/[slug]">) {
  const { slug } = await params;
  return { title: PAGE_META[slug as PageSlug]?.label ?? "Page" };
}

export default async function EditPage({ params }: PageProps<"/admin/pages/[slug]">) {
  await requireAdminPage();
  const { slug: raw } = await params;
  if (!PAGE_SLUGS.includes(raw as PageSlug)) notFound();
  const slug = raw as PageSlug;
  const { content, updatedAt } = await loadPageForEdit(slug);
  const meta = PAGE_META[slug];

  const division = slug === "document-concierge" || slug === "residential-services" ? slug : null;
  const [services, settings] = await Promise.all([division ? listServicesAction() : null, slug === "contact" ? loadSettingsForEdit() : null]);

  return (
    <>
      <AdminPageHeader
        title={meta.label}
        description={updatedAt ? `Last saved ${new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/New_York" }).format(new Date(updatedAt))}.` : "Showing the approved launch content. Save to store your first edit."}
      />
      <div className="space-y-8">
        <ContentEditor
          id={`page-${slug}`}
          title="Page content"
          description="Open a section to edit its text, images, and buttons."
          spec={PAGE_SPECS[slug]}
          initial={content as unknown as Record<string, unknown>}
          save={savePageAction.bind(null, slug)}
          previewHref={meta.path}
        />
        {division && services && <ServicesManager services={services} divisions={[division]} />}
        {settings && (
          <ContentEditor
            id="contact-settings"
            title="Contact details & social links"
            description="Shared across the header, footer, and Contact page."
            spec={CONTACT_SETTINGS_SPEC}
            initial={{ contact: settings.contact, socialLinks: settings.socialLinks }}
            save={saveContactSettingsAction}
          />
        )}
      </div>
    </>
  );
}
