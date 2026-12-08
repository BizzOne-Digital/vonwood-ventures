import { Reveal } from "@/components/animations/Reveal";
import type { ServiceItem } from "@/lib/content-types";
import { ServiceCard } from "./ServiceCard";

export function ServiceGrid({ services }: { services: ServiceItem[] }) {
  if (services.length === 0) {
    return <p className="mt-10 text-center text-muted">Please contact us to discuss the services currently available.</p>;
  }
  return (
    <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((s, i) => (
        <Reveal as="li" key={s._id} delay={(i % 3) * 0.08}>
          <ServiceCard service={s} />
        </Reveal>
      ))}
    </ul>
  );
}
