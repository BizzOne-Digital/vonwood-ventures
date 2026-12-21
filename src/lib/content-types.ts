export type Seo = { title: string; description: string };
export type IconItem = { title: string; description: string; icon: string };
export type Cta = { heading: string; description: string; buttonLabel: string; href: string };
export type InnerHero = { heading: string; description: string; image: string; imageAlt: string };

export type DivisionCard = {
  title: string;
  description: string;
  icon: string;
  image: string;
  imageAlt: string;
  buttonLabel: string;
  href: string;
};

export type HomeContent = {
  hero: {
    eyebrow: string;
    headingLead: string;
    headingHighlight: string;
    description: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
    image: string;
    mobileImage: string;
    imageAlt: string;
    trust: { label: string; icon: string }[];
  };
  divisions: { eyebrow: string; heading: string; description: string; cards: DivisionCard[] };
  about: { eyebrow: string; heading: string; body: string; buttonLabel: string; href: string; image: string; imageAlt: string };
  howItWorks: { heading: string; subtitle: string; steps: IconItem[] };
  whyChoose: { eyebrow: string; heading: string; description: string; items: IconItem[] };
  testimonials: { eyebrow: string; heading: string };
  cta: Cta & { image: string; imageAlt: string };
  seo: Seo;
};

export type AboutContent = {
  hero: InnerHero;
  founder: { eyebrow: string; name: string; role: string; body: string; image: string; imageAlt: string };
  mission: { eyebrow: string; heading: string; description: string };
  commitment: { heading: string; items: IconItem[] };
  divisions: { heading: string; description: string };
  cta: Cta;
  seo: Seo;
};

export type DocumentConciergeContent = {
  hero: InnerHero & { buttonLabel: string };
  services: { eyebrow: string; heading: string; description: string };
  info: { heading: string; body: string; notice: string };
  loanSigning: { eyebrow: string; heading: string; body: string; buttonLabel: string; href: string };
  apostille: { eyebrow: string; heading: string; body: string };
  cta: Cta;
  seo: Seo;
};

export type ResidentialContent = {
  hero: InnerHero & { buttonLabel: string };
  services: { eyebrow: string; heading: string; description: string };
  highlights: { eyebrow: string; heading: string; description: string; items: (IconItem & { serviceSlug: string })[] };
  support: { eyebrow: string; heading: string; description: string; buttonLabel: string; image: string; imageAlt: string };
  cta: Cta;
  seo: Seo;
};

export type ContactContent = {
  hero: InnerHero;
  info: { heading: string; description: string };
  form: { heading: string; intro: string; buttonLabel: string; notice: string; privacy: string; successMessage: string };
  seo: Seo;
};

export type PageContentMap = {
  home: HomeContent;
  about: AboutContent;
  "document-concierge": DocumentConciergeContent;
  "residential-services": ResidentialContent;
  contact: ContactContent;
};

export type SiteSettingsData = {
  brand: { businessName: string; logo: string; favicon: string; ogImage: string };
  contact: { phone: string; email: string; serviceArea: string; appointmentAvailability: string };
  socialLinks: { facebook: string; instagram: string };
  globalCTA: { label: string; href: string };
  footer: { description: string; copyright: string };
};

export type Division = "document-concierge" | "residential-services";

export type ServiceItem = {
  _id: string;
  title: string;
  slug: string;
  division: Division;
  description: string;
  image: string;
  icon: string;
  isActive: boolean;
  displayOrder: number;
  updatedAt?: string;
};

export type TestimonialItem = {
  _id: string;
  customerName: string;
  content: string;
  serviceCategory: string;
  image: string;
  isPublished: boolean;
  displayOrder: number;
  updatedAt?: string;
};
