import Link from "next/link";
import { CalendarDays, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { SocialLinks } from "@/components/shared/SocialIcons";
import { getCurrentYear, getSettings } from "@/lib/content";
import { telHref } from "@/lib/utils";
import { NAV_LINKS } from "./nav";

export async function Footer() {
  const [s, year] = await Promise.all([getSettings(), getCurrentYear()]);
  return (
    <footer className="relative overflow-x-clip border-t border-line bg-warm">
      <div className="gold-rule" aria-hidden="true" />
      <div className="container-site grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr] lg:gap-12 lg:py-16">
        <div>
          <Logo name={s.brand.businessName} logo={s.brand.logo} />
          <p className="mt-5 max-w-sm text-[0.95rem] text-muted">{s.footer.description}</p>
          <div className="mt-6">
            <p className="mb-3 text-sm font-semibold text-hunter">Follow Us</p>
            <SocialLinks facebook={s.socialLinks.facebook} instagram={s.socialLinks.instagram} labeled />
          </div>
        </div>

        <nav aria-label="Footer">
          <h2 className="font-sans text-sm font-semibold tracking-[0.14em] text-hunter uppercase">Quick Links</h2>
          <ul className="mt-4 space-y-1">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-block py-1.5 text-[0.95rem] text-ink/80 transition-colors hover:text-hunter">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Repeats Quick Links, so it is hidden on phones to keep the mobile footer short. */}
        <div className="hidden md:block">
          <h2 className="font-sans text-sm font-semibold tracking-[0.14em] text-hunter uppercase">Our Services</h2>
          <ul className="mt-4 space-y-1">
            <li>
              <Link href="/document-concierge" className="inline-block py-1.5 text-[0.95rem] text-ink/80 hover:text-hunter">
                Document Concierge Services
              </Link>
            </li>
            <li>
              <Link href="/residential-services" className="inline-block py-1.5 text-[0.95rem] text-ink/80 hover:text-hunter">
                Residential Services
              </Link>
            </li>
            <li>
              <Link href={s.globalCTA.href} className="inline-block py-1.5 text-[0.95rem] text-ink/80 hover:text-hunter">
                {s.globalCTA.label}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-sans text-sm font-semibold tracking-[0.14em] text-hunter uppercase">Contact</h2>
          <ul className="mt-4 space-y-3 text-[0.95rem]">
            <li>
              <a href={telHref(s.contact.phone)} className="flex items-center gap-3 hover:text-hunter">
                <Phone className="h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />
                {s.contact.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${s.contact.email}`} className="flex items-center gap-3 break-all hover:text-hunter">
                <Mail className="h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />
                {s.contact.email}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />
              {s.contact.serviceArea} (Service Area)
            </li>
            <li className="flex items-center gap-3">
              <CalendarDays className="h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />
              Appointments {s.contact.appointmentAvailability}
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-site flex flex-col items-center justify-between gap-2 py-5 text-sm text-muted sm:flex-row">
          <p>
            © {year} {s.footer.copyright}
          </p>
          <p>Proudly serving {s.contact.serviceArea}</p>
        </div>
      </div>
    </footer>
  );
}
