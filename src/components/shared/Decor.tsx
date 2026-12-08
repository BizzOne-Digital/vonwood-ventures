import { cn } from "@/lib/utils";

/** Layered organic waves (gold, pink, green) used at the bottom of hero sections. */
export function WaveDivider({ className, fill = "#F8F4EA" }: { className?: string; fill?: string }) {
  return (
    <svg
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-[48px] w-full md:h-[90px]", className)}
    >
      <path d="M0 70 C 360 130 760 0 1440 60 L1440 120 L0 120 Z" fill="#E8B8C4" opacity="0.55" />
      <path d="M0 84 C 420 140 880 20 1440 78" stroke="#C5A047" strokeWidth="2.5" fill="none" />
      <path d="M0 92 C 420 150 900 40 1440 92 L1440 120 L0 120 Z" fill={fill} />
    </svg>
  );
}

export function GoldOrnament({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-3", className)} aria-hidden="true">
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-gold md:w-28" />
      <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 text-gold">
        <path d="M6 0 L12 6 L6 12 L0 6 Z" fill="currentColor" />
      </svg>
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-gold md:w-28" />
    </div>
  );
}
