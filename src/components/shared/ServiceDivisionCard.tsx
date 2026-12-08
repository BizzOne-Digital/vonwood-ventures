import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Icon } from "@/lib/icons";
import type { DivisionCard } from "@/lib/content-types";
import { SiteImage } from "./SiteImage";

export function ServiceDivisionCard({ card, headingLevel = "h3" }: { card: DivisionCard; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <article className="group card card-hover relative grid h-full overflow-hidden bg-gradient-to-br from-warm to-petal-light/60 sm:grid-cols-[0.9fr_1.1fr]">
      <div className="img-zoom relative aspect-[16/10] overflow-hidden sm:aspect-auto sm:min-h-[300px]">
        <SiteImage src={card.image} alt={card.imageAlt} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 45vw, 26vw" className="object-cover object-[72%_50%]" />
      </div>
      <div className="flex flex-col p-6 md:p-8">
        <span className="grid h-12 w-12 place-items-center rounded-xl border border-gold/50 text-gold-deep">
          <Icon name={card.icon} className="h-6 w-6" />
        </span>
        <H className="h-card mt-4">{card.title}</H>
        <span className="mt-3 block h-px w-12 bg-gold" aria-hidden="true" />
        <p className="mt-4 flex-1 text-[0.98rem] text-ink/80">{card.description}</p>
        <Link href={card.href} className="btn btn-primary mt-6 self-start" aria-label={`${card.buttonLabel}: ${card.title}`}>
          {card.buttonLabel}
          <ArrowRight className="arrow h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
