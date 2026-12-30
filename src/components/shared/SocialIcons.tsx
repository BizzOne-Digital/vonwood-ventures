import { cn } from "@/lib/utils";

export function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z" />
    </svg>
  );
}

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** "@handle" from an Instagram profile URL, falling back to "Instagram". */
function instagramHandle(url: string) {
  const m = url.match(/instagram\.com\/([A-Za-z0-9._]+)/);
  return m ? `@${m[1]}` : "Instagram";
}

export function SocialLinks({
  facebook,
  instagram,
  size = "md",
  tone = "green",
  labeled = false,
}: {
  facebook: string;
  instagram: string;
  size?: "sm" | "md";
  tone?: "green" | "light";
  /** Show the network name / handle next to each icon (used under "Follow Us"). */
  labeled?: boolean;
}) {
  const box = size === "sm" ? "h-9 w-9" : "h-11 w-11";
  const style =
    tone === "green"
      ? "border-line text-hunter hover:bg-hunter hover:text-white hover:border-hunter"
      : "border-white/30 text-white hover:bg-white hover:text-hunter";
  const links = [
    { href: facebook, label: "Facebook", text: "Facebook", Icon: FacebookIcon },
    { href: instagram, label: "Instagram", text: instagramHandle(instagram), Icon: InstagramIcon },
  ].filter((l) => l.href);
  if (labeled) {
    return (
      <ul className="flex flex-col gap-2">
        {links.map(({ href, label, text, Icon }) => (
          <li key={label}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${label}: ${text} (opens in a new tab)`}
              className={cn("group inline-flex min-h-11 items-center gap-3 font-medium", tone === "green" ? "text-hunter hover:text-gold-deep" : "text-white hover:text-petal")}
            >
              <span className={cn("grid shrink-0 place-items-center rounded-full border transition-colors duration-200", box, style)}>
                <Icon className="h-[18px] w-[18px]" />
              </span>
              {text}
            </a>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="flex items-center gap-2">
      {links.map(({ href, label, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${label} (opens in a new tab)`}
            className={cn("grid place-items-center rounded-full border transition-colors duration-200", box, style)}
          >
            <Icon className="h-[18px] w-[18px]" />
          </a>
        </li>
      ))}
    </ul>
  );
}
