import { GoldOrnament } from "./Decor";
import { Reveal } from "@/components/animations/Reveal";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  heading,
  description,
  align = "center",
  className,
  as: H = "h2",
  id,
}: {
  eyebrow?: string;
  heading: string;
  description?: string;
  align?: "center" | "left";
  className?: string;
  as?: "h2" | "h3";
  id?: string;
}) {
  return (
    <Reveal className={cn(align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-2xl", className)}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <H id={id} className="h-section">{heading}</H>
      {align === "center" && <GoldOrnament className="my-5" />}
      {description && <p className={cn("text-muted md:text-lg", align === "left" && "mt-4")}>{description}</p>}
    </Reveal>
  );
}
