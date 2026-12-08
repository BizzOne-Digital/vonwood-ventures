import { FounderPortrait } from "@/components/about/FounderPortrait";
import { Reveal } from "@/components/animations/Reveal";
import { CTASection } from "@/components/shared/CTASection";
import { GoldOrnament } from "@/components/shared/Decor";
import { FeatureCards } from "@/components/shared/FeatureCards";
import { InnerPageHero } from "@/components/shared/InnerPageHero";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ServiceDivisionCard } from "@/components/shared/ServiceDivisionCard";
import { getPage } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { paragraphs } from "@/lib/utils";

export const generateMetadata = () => pageMetadata("about");

export default async function AboutPage() {
  const [page, home] = await Promise.all([getPage("about"), getPage("home")]);
  const { hero, founder, mission, commitment, divisions, cta } = page;

  return (
    <>
      <InnerPageHero {...hero} />

      <section className="section-pad" aria-labelledby="founder-heading">
        <div className="container-site grid items-center gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <Reveal dir="left">
            <FounderPortrait image={founder.image} alt={founder.imageAlt} name={founder.name} sizes="(max-width: 1024px) 90vw, 460px" />
          </Reveal>
          <Reveal dir="right">
            <p className="eyebrow">{founder.eyebrow}</p>
            <h2 id="founder-heading" className="h-section mt-3">
              Meet {founder.name}
            </h2>
            <p className="mt-3 font-medium text-gold-deep">{founder.role}</p>
            <span className="mt-5 block h-px w-14 bg-gold" aria-hidden="true" />
            <div className="mt-6 space-y-4 text-[1.02rem] text-ink/80">
              {paragraphs(founder.body).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="relative overflow-hidden bg-hunter py-16 text-white md:py-20" aria-labelledby="mission-heading">
        <div aria-hidden="true" className="absolute -top-24 -right-24 h-72 w-72 rounded-full border border-gold/30" />
        <div aria-hidden="true" className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-hunter-soft/50 blur-2xl" />
        <Reveal className="container-site relative max-w-3xl text-center">
          <p className="eyebrow !text-petal">{mission.eyebrow}</p>
          <h2 id="mission-heading" className="h-section mt-3 text-white">
            {mission.heading}
          </h2>
          <GoldOrnament className="my-6" />
          <p className="text-lg text-white/85 md:text-xl">{mission.description}</p>
        </Reveal>
      </section>

      {commitment.items.length > 0 && (
        <section className="section-pad" aria-labelledby="commitment-heading">
          <div className="container-site">
            <SectionHeading heading={commitment.heading} />
            <div className="mt-12">
              <FeatureCards items={commitment.items} columns={3} tone="pink" />
            </div>
          </div>
        </section>
      )}

      <section className="section-pad bg-warm pt-12" aria-labelledby="divisions-heading">
        <div className="container-site">
          <SectionHeading heading={divisions.heading} description={divisions.description} />
          <div className="mt-12 grid gap-6 lg:grid-cols-2 lg:gap-8">
            {home.divisions.cards.map((card, i) => (
              <Reveal key={i} delay={i * 0.12} className="h-full">
                <ServiceDivisionCard card={card} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CTASection {...cta} />
    </>
  );
}
