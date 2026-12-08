import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { Entrance } from "@/components/animations/Entrance";
import { WaveDivider } from "@/components/shared/Decor";
import { SiteImage } from "@/components/shared/SiteImage";
import { Icon } from "@/lib/icons";
import type { HomeContent } from "@/lib/content-types";

export function HomeHero({ hero }: { hero: HomeContent["hero"] }) {
  const mobile = hero.mobileImage || hero.image;
  return (
    <section className="relative overflow-hidden bg-ivory" aria-labelledby="hero-heading">
      <div aria-hidden="true" className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-petal-light blur-3xl" />
      <div className="container-site relative grid items-center gap-10 pb-24 pt-10 md:pb-32 lg:min-h-[640px] lg:grid-cols-[52fr_48fr] lg:gap-8 lg:pt-6 lg:pb-36">
        <div className="relative z-10 max-w-2xl">
          <Entrance>
            <p className="eyebrow flex items-center gap-3">
              <span className="h-px w-8 bg-gold" aria-hidden="true" />
              {hero.eyebrow}
            </p>
          </Entrance>
          <Entrance delay={0.08}>
            <h1 id="hero-heading" className="h-hero mt-5 font-medium text-ink">
              {hero.headingLead} <span className="font-semibold text-hunter">{hero.headingHighlight}</span>
            </h1>
          </Entrance>
          <Entrance delay={0.18}>
            <p className="mt-6 max-w-xl text-lg text-ink/80 md:text-xl">{hero.description}</p>
          </Entrance>
          <Entrance delay={0.28}>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href={hero.primaryHref} className="btn btn-primary">
                <CalendarDays className="h-[18px] w-[18px]" aria-hidden="true" />
                {hero.primaryLabel}
              </Link>
              <Link href={hero.secondaryHref} className="btn btn-outline bg-warm/60">
                {hero.secondaryLabel}
                <ArrowRight className="arrow h-[18px] w-[18px]" aria-hidden="true" />
              </Link>
            </div>
          </Entrance>
          {hero.trust.length > 0 && (
            <ul className="mt-10 grid gap-4 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-line">
              {hero.trust.map((t, i) => (
                <li key={i}>
                  <Entrance delay={0.38 + i * 0.1} className="flex items-center gap-3 sm:px-4 sm:first:pl-0">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold/50 text-hunter">
                      <Icon name={t.icon} className="h-5 w-5" />
                    </span>
                    <span className="text-sm leading-snug font-medium text-hunter">{t.label}</span>
                  </Entrance>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Entrance dir="right" delay={0.15} className="relative">
          <div className="relative mx-auto aspect-[4/3] w-full max-w-[640px] sm:aspect-[16/10] lg:aspect-[6/5] lg:max-w-none">
            <div aria-hidden="true" className="absolute -inset-3 rounded-[28px] border border-gold/50 lg:-inset-4" />
            <div className="relative h-full overflow-hidden rounded-[24px] shadow-[var(--shadow-lift)]">
              {hero.mobileImage ? (
                <>
                  <SiteImage src={mobile} alt={hero.imageAlt} fill priority sizes="(max-width: 1024px) 100vw, 1px" className="object-cover lg:hidden" />
                  <SiteImage src={hero.image} alt={hero.imageAlt} fill priority sizes="(max-width: 1024px) 1px, 48vw" className="hidden object-cover object-[96%_60%] lg:block" />
                </>
              ) : (
                <SiteImage src={hero.image} alt={hero.imageAlt} fill priority sizes="(max-width: 1024px) 100vw, 48vw" className="object-cover object-[96%_60%]" />
              )}
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-hunter-deep/25 to-transparent" />
            </div>
            <div aria-hidden="true" className="absolute -bottom-5 -left-5 hidden h-24 w-24 rounded-full bg-petal/70 lg:block" />
          </div>
        </Entrance>
      </div>
      <WaveDivider fill="#F8F4EA" />
    </section>
  );
}
