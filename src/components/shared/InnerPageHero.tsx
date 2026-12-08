import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { Entrance } from "@/components/animations/Entrance";
import { SiteImage } from "./SiteImage";

export function InnerPageHero({
  heading,
  description,
  image,
  imageAlt,
  buttonLabel,
  buttonHref = "/contact#appointment",
}: {
  heading: string;
  description: string;
  image: string;
  imageAlt: string;
  buttonLabel?: string;
  buttonHref?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-hunter text-white">
      <div className="grid lg:min-h-[420px] lg:grid-cols-[1.05fr_1fr]">
        <div className="split-left relative z-10 flex flex-col justify-center py-14 pb-24 md:py-20 md:pb-28 lg:py-20 lg:pb-28">
          <Entrance>
            <span className="mb-5 block h-px w-14 bg-gold" aria-hidden="true" />
            <h1 className="h-inner font-medium text-white">{heading}</h1>
          </Entrance>
          <Entrance delay={0.12}>
            <p className="mt-5 max-w-xl text-lg text-white/85">{description}</p>
          </Entrance>
          {buttonLabel && (
            <Entrance delay={0.22}>
              <Link href={buttonHref} className="btn btn-petal mt-8">
                <CalendarDays className="h-[18px] w-[18px]" aria-hidden="true" />
                {buttonLabel}
              </Link>
            </Entrance>
          )}
        </div>
        <div className="relative hidden lg:block">
          <SiteImage src={image} alt={imageAlt} fill priority sizes="50vw" className="object-cover" />
          {/* Curved green edge blending the photo into the panel */}
          <svg viewBox="0 0 120 400" preserveAspectRatio="none" className="absolute inset-y-0 -left-px h-full w-[120px]" aria-hidden="true">
            <path d="M0 0 H70 C 10 120 10 280 70 400 H0 Z" fill="#234735" />
            <path d="M70 0 C 10 120 10 280 70 400" stroke="#C5A047" strokeWidth="2.5" fill="none" />
          </svg>
        </div>
      </div>
      <svg viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[44px] w-full md:h-[70px]">
        <path d="M0 50 C 380 100 820 0 1440 40 L1440 90 L0 90 Z" fill="#E8B8C4" opacity="0.7" />
        <path d="M0 62 C 400 110 900 18 1440 56" stroke="#C5A047" strokeWidth="2.5" fill="none" />
        <path d="M0 70 C 420 120 920 30 1440 70 L1440 90 L0 90 Z" fill="#F8F4EA" />
      </svg>
    </section>
  );
}
