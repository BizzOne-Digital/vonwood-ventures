import Link from "next/link";
import { SiteImage } from "./SiteImage";
import { cn } from "@/lib/utils";

/** Interim wordmark. Replace by uploading the approved logo in Website Settings. */
export function Logo({ name, logo, className, tone = "green" }: { name: string; logo?: string; className?: string; tone?: "green" | "light" }) {
  const [first, ...rest] = name.replace(/\s+LLC$/i, "").split(" ");
  const suffix = /LLC$/i.test(name) ? "Ventures LLC" : rest.join(" ");
  return (
    <Link href="/" className={cn("inline-flex items-center gap-3 rounded-md", className)} aria-label={`${name} home`}>
      {logo ? (
        <SiteImage src={logo} alt={name} width={180} height={90} className="h-12 w-auto object-contain md:h-14" priority />
      ) : (
        <>
          <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0 md:h-12 md:w-12" aria-hidden="true">
            {/* Interim mark (green V, petal pink W, gold sweep) until the approved logo file is uploaded. */}
            <path d="M4 9 L13 33 L22 9" stroke={tone === "green" ? "#234735" : "#fff"} strokeWidth="3.4" fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <path d="M19 9 L24.5 31 L30 17 L35.5 31 L44 9" stroke="#E8B8C4" strokeWidth="3.4" fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <path d="M5 41 Q24 33 44 39" stroke="#C5A047" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          </svg>
          <span className="flex flex-col leading-none">
            <span className={cn("font-logo text-[1.55rem] font-semibold md:text-[1.75rem]", tone === "green" ? "text-hunter" : "text-white")}>
              {first === "VonWood" ? "VonWood" : first}
            </span>
            <span className={cn("mt-1 text-[0.62rem] font-semibold tracking-[0.32em] uppercase", tone === "green" ? "text-gold-deep" : "text-petal")}>
              {first === "VonWood" ? suffix : rest.join(" ")}
            </span>
          </span>
        </>
      )}
    </Link>
  );
}
