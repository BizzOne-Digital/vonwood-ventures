import { Reveal } from "@/components/animations/Reveal";
import { Icon } from "@/lib/icons";
import type { IconItem } from "@/lib/content-types";
import { cn } from "@/lib/utils";

export function FeatureCards({ items, columns = 4, tone = "warm" }: { items: IconItem[]; columns?: 3 | 4; tone?: "warm" | "pink" }) {
  return (
    <ul className={cn("grid gap-5 sm:grid-cols-2", columns === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
      {items.map((item, i) => (
        <Reveal as="li" key={i} delay={i * 0.08}>
          <div className={cn("card card-hover h-full p-7", tone === "pink" && "bg-gradient-to-b from-warm to-petal-light/70")}>
            <span className="relative grid h-14 w-14 place-items-center rounded-xl bg-hunter text-white">
              <Icon name={item.icon} className="h-6 w-6" />
              <span aria-hidden="true" className="absolute -right-1.5 -bottom-1.5 h-4 w-4 rounded-full border-2 border-warm bg-gold" />
            </span>
            <h3 className="mt-5 text-[1.25rem]">{item.title}</h3>
            <p className="mt-2 text-[0.96rem] text-muted">{item.description}</p>
          </div>
        </Reveal>
      ))}
    </ul>
  );
}
