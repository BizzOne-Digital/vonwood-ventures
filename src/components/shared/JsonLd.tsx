import type { SiteSettingsData } from "@/lib/content-types";

import { SITE_URL } from "@/lib/site";

/** Verified business details only; no street address is published. */
export function JsonLd({ settings: s }: { settings: SiteSettingsData }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${SITE_URL}/#business`,
    name: s.brand.businessName,
    url: SITE_URL,
    telephone: s.contact.phone,
    email: s.contact.email,
    description: s.footer.description,
    founder: { "@type": "Person", name: "Sharvon Woodard" },
    areaServed: { "@type": "State", name: s.contact.serviceArea || "Maryland" },
    sameAs: [s.socialLinks.facebook, s.socialLinks.instagram].filter(Boolean),
    knowsAbout: ["Notary services", "Mobile notary", "Remote online notarization", "Loan signing support", "Rental property support"],
  };
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output with "<" escaped cannot break out of the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
