import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Icon } from "@/lib/icons";
import type { ServiceItem } from "@/lib/content-types";
import { SiteImage } from "@/components/shared/SiteImage";

export function ServiceCard({ service }: { service: ServiceItem }) {
  return (
    <article className="group card card-hover flex h-full flex-col overflow-hidden">
      {service.image && (
        <div className="img-zoom relative aspect-[4/3] overflow-hidden">
          <SiteImage src={service.image} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px" className="object-cover" />
        </div>
      )}
      <div className="flex flex-1 flex-col items-center p-7 text-center">
        <span className="icon-ring h-16 w-16 transition-transform duration-300 group-hover:scale-105">
          <Icon name={service.icon} className="h-7 w-7 text-hunter" />
        </span>
        <h3 className="mt-5 text-[1.3rem] leading-snug">{service.title}</h3>
        <p className="mt-3 flex-1 text-[0.96rem] text-muted">{service.description}</p>
        <Link
          href={`/contact?service=${encodeURIComponent(service.slug)}#appointment`}
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-[0.95rem] font-semibold text-hunter underline decoration-gold decoration-2 underline-offset-[6px] hover:text-hunter-deep"
          aria-label={`Request this service: ${service.title}`}
        >
          Request This Service
          <ArrowRight className="arrow h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
