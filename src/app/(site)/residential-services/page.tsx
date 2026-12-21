import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { CTASection } from "@/components/shared/CTASection";
import { HowItWorks } from "@/components/shared/HowItWorks";
import { InnerPageHero } from "@/components/shared/InnerPageHero";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { SiteImage } from "@/components/shared/SiteImage";
import { Icon } from "@/lib/icons";
import { ServiceGrid } from "@/components/services/ServiceGrid";
import { getActiveServices, getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { paragraphs } from "@/lib/utils";

export const generateMetadata = () => pageMetadata("residential-services");

export default async function ResidentialServicesPage() {
  const [page, home, services] = await Promise.all([getPage("residential-services"), getPage("home"), getActiveServices("residential-services")]);
  const { hero, support, cta, highlights } = page;

  return (
    <>
      <InnerPageHero {...hero} />

      {highlights.items.length > 0 && (
        <section className="section-pad bg-warm" aria-labelledby="highlights-heading">
          <div className="container-site">
            <SectionHeading id="highlights-heading" eyebrow={highlights.eyebrow} heading={highlights.heading} description={highlights.description} />
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {highlights.items.map((item, i) => (
                <Reveal key={item.title} delay={i * 0.08} className="card card-hover flex flex-col border-t-4 border-t-gold p-8">
                  <span className="icon-ring h-14 w-14 shrink-0 self-start"><Icon name={item.icon} className="h-6 w-6" /></span>
                  <h3 className="h-card mt-6">{item.title}</h3>
                  <p className="mt-3 text-ink/75">{item.description}</p>
                  <div className="mt-auto pt-6">
                    <Link
                      href={item.serviceSlug ? `/contact?service=${encodeURIComponent(item.serviceSlug)}#appointment` : "/contact#appointment"}
                      className="font-semibold text-hunter underline decoration-gold underline-offset-4 hover:text-gold-deep"
                      aria-label={`Request a property consultation: ${item.title}`}
                    >
                      Request a Property Consultation
                    </Link>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section-pad" aria-labelledby="res-services-heading">
        <div className="container-site">
          <SectionHeading id="res-services-heading" eyebrow={page.services.eyebrow} heading={page.services.heading} description={page.services.description} />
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
