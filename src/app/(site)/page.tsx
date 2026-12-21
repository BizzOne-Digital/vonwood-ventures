import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HomeHero } from "@/components/home/HomeHero";
import { TestimonialCarousel } from "@/components/home/TestimonialCarousel";
import { Reveal } from "@/components/animations/Reveal";
import { CTASection } from "@/components/shared/CTASection";
import { FeatureCards } from "@/components/shared/FeatureCards";
import { HowItWorks } from "@/components/shared/HowItWorks";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ServiceDivisionCard } from "@/components/shared/ServiceDivisionCard";
import { SiteImage } from "@/components/shared/SiteImage";
import { getPage, getPublishedTestimonials } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { paragraphs } from "@/lib/utils";

export const generateMetadata = () => pageMetadata("home");

export default async function HomePage() {
  const [page, testimonials] = await Promise.all([getPage("home"), getPublishedTestimonials()]);
  const { hero, divisions, about, howItWorks, whyChoose, cta } = page;

  return (
    <>
      <HomeHero hero={hero} />

      {/* Service divisions */}
      <section id="services" className="section-pad pt-8 md:pt-10" aria-labelledby="services-heading">
        <div className="container-site">
          <SectionHeading eyebrow={divisions.eyebrow} heading={divisions.heading} description={divisions.description} />
          <div className="mt-12 grid gap-6 lg:grid-cols-2 lg:gap-8">
            {divisions.cards.map((card, i) => (
              <Reveal key={i} delay={i * 0.12} className="h-full">
                <ServiceDivisionCard card={card} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* About preview */}
      <section className="section-pad relative overflow-hidden bg-warm" aria-labelledby="about-heading">
        <div aria-hidden="true" className="absolute top-1/2 -right-40 h-96 w-96 -translate-y-1/2 rounded-full bg-petal-light blur-3xl" />
        <div className="container-site relative grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <Reveal dir="left" className="relative mx-auto w-full max-w-[440px]">
            <div aria-hidden="true" className="absolute -inset-3 translate-x-4 translate-y-4 rounded-[22px] border border-gold/60" />
            <div aria-hidden="true" className="absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-petal/50" />
            <div className="relative aspect-[1122/1402] overflow-hidden rounded-[20px] bg-hunter shadow-[var(--shadow-lift)]">
              <SiteImage src={about.image} alt={about.imageAlt} fill sizes="(max-width: 1024px) 90vw, 440px" className="object-contain object-top" />
            </div>
          </Reveal>
          <Reveal dir="right">
            <p className="eyebrow">{about.eyebrow}</p>
            <h2 id="about-heading" className="h-section mt-3">
              {about.heading}
            </h2>
            <span className="mt-5 block h-px w-14 bg-gold" aria-hidden="true" />
            <div className="mt-6 space-y-4 text-ink/80">
              {paragraphs(about.body).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <Link href={about.href} className="btn btn-outline mt-8">
              {about.buttonLabel}
              <ArrowRight className="arrow h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>

      <HowItWorks data={howItWorks} />

      {/* Why choose us */}
      {whyChoose.items.length > 0 && (
        <section className="section-pad bg-gradient-to-b from-petal-light/60 to-ivory" aria-labelledby="why-heading">
          <div className="container-site">
            <SectionHeading eyebrow={whyChoose.eyebrow} heading={whyChoose.heading} description={whyChoose.description} />
            <div className="mt-12">
              <FeatureCards items={whyChoose.items} />
            </div>
          </div>
        </section>
      )}

      {/* Testimonials: only genuine, published reviews; hidden when none exist */}
      {testimonials.length > 0 && (
        <section className="section-pad" aria-labelledby="testimonials-heading">
          <div className="container-site">
            <SectionHeading eyebrow={page.testimonials.eyebrow} heading={page.testimonials.heading} />
            <div className="mt-10">
              <TestimonialCarousel items={testimonials} />
            </div>
          </div>
        </section>
      )}

      <CTASection {...cta} />
    </>
  );
}
