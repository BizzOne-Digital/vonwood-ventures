import { requireAdminPage } from "@/lib/auth";
import { loadPageForEdit, savePageSeoAction } from "@/actions/pages";
import { loadSettingsForEdit, saveSettingsAction } from "@/actions/settings";
import { ContentEditor } from "@/components/admin/ContentEditor";
import { AdminPageHeader } from "@/components/admin/Skeleton";
import { PAGE_META, PAGE_SLUGS, SETTINGS_SPEC, type Field } from "@/lib/content-spec";

export const metadata = { title: "Website Settings" };

const SEO_SPEC: Field[] = [
  { type: "text", key: "title", label: "Page title", max: 70, required: true },
  { type: "textarea", key: "description", label: "Meta description", max: 170, rows: 2, required: true },
];

export default async function SettingsPage() {
  await requireAdminPage();
  const [settings, ...pages] = await Promise.all([loadSettingsForEdit(), ...PAGE_SLUGS.map((s) => loadPageForEdit(s))]);
  return (
    <>
      <AdminPageHeader title="Website Settings" description="Business details, logo, social links, header button, footer, and search engine settings." />
      <div className="space-y-8">
        <ContentEditor id="settings" title="Global settings" spec={SETTINGS_SPEC} initial={settings as unknown as Record<string, unknown>} save={saveSettingsAction} />
        <h2 className="pt-4 text-2xl">Page SEO</h2>
        {PAGE_SLUGS.map((slug, i) => (
          <ContentEditor
            key={slug}
            id={`seo-${slug}`}
            title={PAGE_META[slug].label}
            spec={SEO_SPEC}
            initial={(pages[i].content as unknown as { seo: Record<string, unknown> }).seo}
            save={savePageSeoAction.bind(null, slug)}
            previewHref={PAGE_META[slug].path}
          />
        ))}
      </div>
    </>
  );
}
