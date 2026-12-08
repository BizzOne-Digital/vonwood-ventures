import { Reveal } from "@/components/animations/Reveal";
import { Icon } from "@/lib/icons";
import type { HomeContent } from "@/lib/content-types";
import { SectionHeading } from "./SectionHeading";

export function HowItWorks({ data, tone = "ivory" }: { data: HomeContent["howItWorks"]; tone?: "ivory" | "warm" }) {
  return (
    <section className={tone === "warm" ? "section-pad bg-warm" : "section-pad"} aria-labelledby="how-heading">
      <div className="container-site">
        <SectionHeading heading={data.heading} description={data.subtitle} />
        <ol className="relative mt-12 grid gap-6 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-4">
          {data.steps.map((step, i) => (
            <Reveal as="li" key={i} delay={i * 0.1} className="relative flex gap-5 text-left lg:flex-col lg:items-center lg:px-4 lg:text-center">
              {/* connector */}
              {i < data.steps.length - 1 && (
                <svg viewBox="0 0 60 12" aria-hidden="true" className="absolute top-9 -right-6 hidden h-3 w-12 text-gold lg:block">
                  <path d="M0 6 H54 M48 1 L55 6 L48 11" stroke="currentColor" strokeWidth="1.5" fill="none" />
                </svg>
              )}
              {i < data.steps.length - 1 && <span aria-hidden="true" className="absolute top-[72px] bottom-[-24px] left-[35px] w-px bg-gold/40 sm:hidden" />}
              <span className="icon-ring relative z-10 h-[72px] w-[72px] shrink-0 bg-petal/45">
                <Icon name={step.icon} className="h-8 w-8" />
              </span>
              <div>
                <h3 className="font-serif text-[1.25rem] lg:mt-4">
                  <span className="text-gold-deep">{i + 1}.</span> {step.title}
                </h3>
                <p className="mt-2 text-[0.96rem] text-muted">{step.description}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
