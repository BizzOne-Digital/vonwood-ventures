import Link from "next/link";
import { CalendarDays, FileSignature, Globe, Info } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { CTASection } from "@/components/shared/CTASection";
import { HowItWorks } from "@/components/shared/HowItWorks";
import { InnerPageHero } from "@/components/shared/InnerPageHero";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ServiceGrid } from "@/components/services/ServiceGrid";
import { getActiveServices, getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { paragraphs } from "@/lib/utils";

export const generateMetadata = () => pageMetadata("document-concierge");

export default async function DocumentConciergePage() {
  const [page, home, services] = await Promise.all([getPage("document-concierge"), getPage("home"), getActiveServices("document-concierge")]);
  const { hero, info, cta, loanSigning, apostille } = page;

  return (
    <>
      <InnerPageHero {...hero} />

      <section className="section-pad" aria-labelledby="doc-services-heading">
        <div className="container-site">
          <SectionHeading id="doc-services-heading" eyebrow={page.services.eyebrow} heading={page.services.heading} description={page.services.description} />
          <ServiceGrid services={services} />
        </div>
      </section>

      <section className="pb-4" aria-labelledby="info-heading">
        <div className="container-site">
          <Reveal className="relative overflow-hidden rounded-[20px] border border-petal/70 bg-petal-light px-6 py-10 md:px-14 md:py-14">
            <div aria-hidden="true" className="absolute -top-16 -right-16 h-48 w-48 rounded-full border border-gold/40" />
            <div className="relative grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
              <div>
                <h2 id="info-heading" className="h-section">
                  {info.heading}
                </h2>
                <span className="mt-5 block h-px w-14 bg-gold" aria-hidden="true" />
                <div className="mt-6 space-y-4 text-ink/80">
                  {paragraphs(info.body).map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
                <Link href="/contact#appointment" className="btn btn-primary mt-8">
                  <CalendarDays className="h-[18px] w-[18px]" aria-hidden="true" />
                  Request an Appointment
                </Link>
              </div>
              <aside className="rounded-2xl border border-gold/40 bg-warm p-6" aria-label="Important notice">
                <p className="flex items-center gap-2 font-semibold text-hunter">
                  <Info className="h-5 w-5 text-gold-deep" aria-hidden="true" /> Please note
                </p>
                <p className="mt-3 text-[0.95rem] text-muted">{info.notice}</p>
              </aside>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section-pad" aria-label="Loan signings and apostille assistance">
        <div className="container-site grid gap-8 lg:grid-cols-2">
          <Reveal className="card flex flex-col p-8 md:p-10" id="loan-signing">
            <span className="icon-ring h-14 w-14 shrink-0 self-start"><FileSignature className="h-6 w-6" aria-hidden="true" /></span>
            <p className="eyebrow mt-6">{loanSigning.eyebrow}</p>
            <h2 className="h-card mt-2 text-[1.7rem]">{loanSigning.heading}</h2>
            <span className="mt-4 block h-px w-14 bg-gold" aria-hidden="true" />
            <div className="mt-5 space-y-4 text-ink/80">
              {paragraphs(loanSigning.body).map((p, i) => <p key={i}>{p}</p>)}
            </div>
            <div className="mt-auto pt-8">
              <Link href={loanSigning.href} className="btn btn-primary">
                <CalendarDays className="h-[18px] w-[18px]" aria-hidden="true" />
                {loanSigning.buttonLabel}
              </Link>
            </div>
          </Reveal>
          <Reveal className="card flex flex-col p-8 md:p-10" id="apostille">
            <span className="icon-ring h-14 w-14 shrink-0 self-start"><Globe className="h-6 w-6" aria-hidden="true" /></span>
            <p className="eyebrow mt-6">{apostille.eyebrow}</p>
            <h2 className="h-card mt-2 text-[1.7rem]">{apostille.heading}</h2>
            <span className="mt-4 block h-px w-14 bg-gold" aria-hidden="true" />
            <div className="mt-5 space-y-4 text-ink/80">
              {paragraphs(apostille.body).map((p, i) => <p key={i}>{p}</p>)}
            </div>
            <div className="mt-auto pt-8">
              <Link href="/contact?service=apostille-assistance#appointment" className="btn btn-outline">
                Ask About Apostille Assistance
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <HowItWorks data={home.howItWorks} />
      <CTASection {...cta} />
    </>
  );
}
