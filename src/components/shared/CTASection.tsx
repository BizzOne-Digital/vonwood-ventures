import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { SiteImage } from "./SiteImage";

export function CTASection({
  heading,
  description,
  buttonLabel,
  href,
  image,
  imageAlt = "",
}: {
  heading: string;
  description: string;
  buttonLabel: string;
  href: string;
  image?: string;
  imageAlt?: string;
}) {
  return (
    <section className="px-0 pb-0" aria-labelledby="cta-heading">
      <div className="relative overflow-hidden bg-hunter text-white">
        <div aria-hidden="true" className="absolute -top-20 -left-20 h-64 w-64 rounded-full bg-hunter-soft/60 blur-2xl" />
        <div className={image ? "grid lg:grid-cols-[1.1fr_1fr]" : ""}>
          <div className={image ? "split-left relative z-10 py-14 md:py-20" : "container-site relative z-10 py-14 text-center md:py-20"}>
            <Reveal>
              <span className={image ? "mb-5 block h-px w-14 bg-gold" : "mx-auto mb-5 block h-px w-14 bg-gold"} aria-hidden="true" />
              <h2 id="cta-heading" className="h-section font-medium text-white">
                {heading}
              </h2>
              <p className={image ? "mt-4 max-w-xl text-lg text-white/85" : "mx-auto mt-4 max-w-2xl text-lg text-white/85"}>{description}</p>
              <Link href={href} className="btn btn-petal mt-8">
                <CalendarDays className="h-[18px] w-[18px]" aria-hidden="true" />
                {buttonLabel}
              </Link>
            </Reveal>
          </div>
          {image && (
            <div className="relative min-h-[240px] sm:min-h-[320px]">
              <SiteImage src={image} alt={imageAlt} fill sizes="(max-width: 1024px) 100vw, 48vw" className="object-cover" />
              <svg viewBox="0 0 120 400" preserveAspectRatio="none" className="absolute inset-y-0 -left-px hidden h-full w-[110px] lg:block" aria-hidden="true">
                <path d="M0 0 H60 C 0 130 0 270 60 400 H0 Z" fill="#234735" />
                <path d="M60 0 C 0 130 0 270 60 400" stroke="#C5A047" strokeWidth="3" fill="none" />
              </svg>
              <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="absolute inset-x-0 -top-px h-8 w-full lg:hidden" aria-hidden="true">
                <path d="M0 0 H1440 V20 C 1000 60 400 0 0 30 Z" fill="#234735" />
                <path d="M1440 20 C 1000 60 400 0 0 30" stroke="#C5A047" strokeWidth="3" fill="none" />
              </svg>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
