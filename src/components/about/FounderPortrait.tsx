import { SiteImage } from "@/components/shared/SiteImage";

/** Shows the founder headshot; until one is uploaded, an elegant monogram is used (never a stand-in person). */
export function FounderPortrait({ image, alt, name, sizes }: { image: string; alt: string; name: string; sizes: string }) {
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <div className="relative mx-auto w-full max-w-[460px]">
      <div aria-hidden="true" className="absolute -inset-3 translate-x-4 translate-y-4 rounded-[22px] border border-gold/60" />
      <div aria-hidden="true" className="absolute -top-6 -left-6 h-28 w-28 rounded-full bg-petal/60" />
      <div className="relative aspect-[4/5] overflow-hidden rounded-[20px] bg-gradient-to-br from-hunter to-hunter-deep shadow-[var(--shadow-lift)]">
        {image ? (
          <SiteImage src={image} alt={alt} fill sizes={sizes} className="object-cover" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center text-center text-white" role="img" aria-label={`${name} monogram`}>
            <span className="grid h-36 w-36 place-items-center rounded-full border border-gold/70 font-logo text-6xl text-white">{initials}</span>
            <span className="mt-6 font-serif text-2xl">{name}</span>
            <span className="mt-2 h-px w-12 bg-gold" />
          </div>
        )}
      </div>
    </div>
  );
}
