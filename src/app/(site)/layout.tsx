import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { JsonLd } from "@/components/shared/JsonLd";
import { getSettings } from "@/lib/content";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const s = await getSettings();
  return (
    <>
      <Header
        businessName={s.brand.businessName}
        logo={s.brand.logo}
        ctaLabel={s.globalCTA.label}
        ctaHref={s.globalCTA.href}
        facebook={s.socialLinks.facebook}
        instagram={s.socialLinks.instagram}
      />
      <main id="main" className="flex-1 overflow-x-clip">
        {children}
      </main>
      <Footer />
      <JsonLd settings={s} />
    </>
  );
}
