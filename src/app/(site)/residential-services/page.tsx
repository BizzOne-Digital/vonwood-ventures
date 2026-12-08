import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { CTASection } from "@/components/shared/CTASection";
import { HowItWorks } from "@/components/shared/HowItWorks";
import { InnerPageHero } from "@/components/shared/InnerPageHero";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { SiteImage } from "@/components/shared/SiteImage";
import { ServiceGrid } from "@/components/services/ServiceGrid";
import { getActiveServices, getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { paragraphs } from "@/lib/utils";

export const generateMetadata = () => pageMetadata("residential-services");

export default async function ResidentialServicesPage() {
  const [page, home, services] = await Promise.all([getPage("residential-services"), getPage("home"), getActiveServices("residential-services")]);
  const { hero, support, cta } = page;

  return (
    <>
      <InnerPageHero {...hero} />

      <section className="section-pad" aria-labelledby="res-services-heading">
        <div className="container-site">
          <SectionHeading eyebrow={page.services.eyebrow} heading={page.services.heading} description={page.services.description} />
          <ServiceGrid services={services} />
        </div>
      </section>

      <section className="section-pad relative overflow-hidden bg-warm" aria-labelledby="support-heading">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal dir="left">
            <p className="eyebrow">{support.eyebrow}</p>
            <h2 id="support-heading" className="h-section mt-3">
              {support.heading}
            </h2>
            <span className="mt-5 block h-px w-14 bg-gold" aria-hidden="true" />
            <div className="mt-6 space-y-4 text-ink/80">
              {paragraphs(support.description).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <Link href="/contact#appointment" className="btn btn-primary mt-8">
              <CalendarDays className="h-[18px] w-[18px]" aria-hidden="true" />
              {support.buttonLabel}
            </Link>
          </Reveal>
          <Reveal dir="right" className="relative">
            <div aria-hidden="true" className="absolute -inset-3 -translate-x-4 translate-y-4 rounded-[22px] border border-gold/60" />
            <div className="relative aspect-[7/5] overflow-hidden rounded-[20px] shadow-[var(--shadow-lift)]">
              <SiteImage src={support.image} alt={support.imageAlt} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            </div>
          </Reveal>
        </div>
      </section>

      <HowItWorks data={home.howItWorks} />
      <CTASection {...cta} />
    </>
  );
}
