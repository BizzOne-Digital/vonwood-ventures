import { Suspense } from "react";
import { CalendarDays, Mail, MapPin, Phone } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { AppointmentForm, AppointmentFormWithParams, type ServiceOptionGroup } from "@/components/contact/AppointmentForm";
import { InnerPageHero } from "@/components/shared/InnerPageHero";
import { SocialLinks } from "@/components/shared/SocialIcons";
import { getActiveServices, getPage, getSettings } from "@/lib/content";
import { DIVISION_LABELS, GENERAL_INQUIRY } from "@/lib/defaults";
import { pageMetadata } from "@/lib/metadata";
import { telHref } from "@/lib/utils";

export const generateMetadata = () => pageMetadata("contact");

export default async function ContactPage() {
  const [page, settings, services] = await Promise.all([getPage("contact"), getSettings(), getActiveServices()]);
  const { hero, info, form } = page;
  const c = settings.contact;

  const groups: ServiceOptionGroup[] = (["document-concierge", "residential-services"] as const)
    .map((d) => ({
      label: DIVISION_LABELS[d],
      options: services.filter((s) => s.division === d).map((s) => ({ value: s.slug, label: s.title })),
    }))
    .filter((g) => g.options.length > 0);
  groups.push({ label: "Other", options: [{ value: GENERAL_INQUIRY.slug, label: GENERAL_INQUIRY.title }] });

  const formProps = { groups, ...form };

  const details = [
    { Icon: Phone, label: "Phone", value: c.phone, href: telHref(c.phone) },
    { Icon: Mail, label: "Email", value: c.email, href: `mailto:${c.email}` },
    { Icon: MapPin, label: "Service Area", value: c.serviceArea },
    { Icon: CalendarDays, label: "Appointments", value: c.appointmentAvailability },
  ];

  return (
    <>
      <InnerPageHero {...hero} />
      <section className="section-pad" aria-label="Contact details and appointment form">
        <div className="container-site grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal dir="left">
            <h2 className="h-section">{info.heading}</h2>
            <span className="mt-5 block h-px w-14 bg-gold" aria-hidden="true" />
            <p className="mt-5 text-ink/80">{info.description}</p>
            <ul className="mt-8 space-y-5">
              {details.map(({ Icon, label, value, href }) => (
                <li key={label} className="flex items-start gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold/60 text-gold-deep">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="pt-1">
                    <span className="block text-sm font-semibold text-hunter">{label}</span>
                    {href ? (
                      <a href={href} className="break-all text-ink/85 underline-offset-4 hover:text-hunter hover:underline">
                        {value}
                      </a>
                    ) : (
                      <span className="text-ink/85">{value}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-10">
              <p className="mb-3 text-sm font-semibold text-hunter">Follow Us</p>
              <SocialLinks facebook={settings.socialLinks.facebook} instagram={settings.socialLinks.instagram} labeled />
            </div>
          </Reveal>

          <Reveal dir="right">
            <div id="appointment" className="relative rounded-[20px] border border-gold/40 bg-warm p-6 shadow-[var(--shadow-lift)] sm:p-8 md:p-10">
              <span aria-hidden="true" className="absolute inset-x-8 top-0 h-[3px] rounded-b bg-gold" />
              <Suspense fallback={<AppointmentForm {...formProps} />}>
                <AppointmentFormWithParams {...formProps} />
              </Suspense>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
