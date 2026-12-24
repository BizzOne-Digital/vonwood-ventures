/**
 * Approved launch content. Used by the idempotent seed script and as a safe
 * fallback while the database is not configured (for example, the first build).
 * Not imported with "server-only" so CLI scripts can reuse it.
 */
import type { Division, PageContentMap, SiteSettingsData } from "./content-types";

const u = (id: string, w = 1600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

/** Previous Unsplash placeholders, kept so existing databases can be migrated safely. */
export const LEGACY_IMG = {
  homeHero: u("photo-1562664377-709f2c337eb2", 2000),
  docCard: u("photo-1450101499163-c8848c66ca85", 1200),
  resCard: u("photo-1582063289852-62e3ba2747f8", 1200),
  homeAbout: u("photo-1517502884422-41eaead166d4", 1400),
  homeCta: u("photo-1560518883-ce09059eeffa", 1600),
  aboutHero: u("photo-1593062096033-9a26b09da705", 2000),
  docHero: u("photo-1586282391129-76a6df230234", 2000),
  resHero: u("photo-1572120360610-d971b9d7767c", 2000),
  resSupport: u("photo-1582063289852-62e3ba2747f8", 1400),
  contactHero: u("photo-1524758631624-e2822e304c36", 2000),
  og: "https://images.unsplash.com/photo-1562664377-709f2c337eb2?auto=format&fit=crop&w=1200&h=630&q=80",
};

/** Approved website image pack (public/images/site). Illustrative, replaceable in the admin. */
export const IMG = {
  homeHero: "/images/site/04-homepage-hero-desktop.webp",
  docCard: "/images/site/06-document-concierge-card.webp",
  resCard: "/images/site/07-residential-services-card.webp",
  homeAbout: "/images/site/08-homepage-about.webp",
  homeCta: "/images/site/09-homepage-cta.webp",
  aboutHero: "/images/site/10-about-page-hero.webp",
  docHero: "/images/site/11-document-concierge-hero.webp",
  resHero: "/images/site/12-residential-services-hero.webp",
  resSupport: "/images/site/13-residential-support.webp",
  contactHero: "/images/site/14-contact-page-hero.webp",
  og: "/images/site/15-social-sharing.webp",
  founder: "/images/site/founder-sharvon-woodard.webp",
};

const appointment = "/contact#appointment";

const steps = [
  { title: "Request an Appointment", description: "Choose the service you need and submit your request.", icon: "calendar-plus" },
  { title: "We Follow Up", description: "We review your request and confirm the details with you.", icon: "mail" },
  { title: "Get Scheduled", description: "We arrange a convenient appointment time that works for your needs.", icon: "calendar-check" },
  { title: "Service Completed", description: "Receive professional, reliable support for your document or property needs.", icon: "handshake" },
];

/** Previous placeholder bio, kept so existing databases can be migrated safely. */
export const LEGACY_FOUNDER_BIO = `VonWood Ventures LLC is a Maryland business founded by Sharvon Woodard, a Maryland commissioned notary and licensed real estate professional.

Through our Document Concierge and Residential Services divisions, we help individuals, families, businesses, and rental property owners find dependable support.

Our goal is to make professional services easier to understand, more approachable, and convenient to request.`;

/** First-draft version of the client's bio (kept for safe migration of existing databases). */
export const DRAFT1_FOUNDER_BIO = `Hi, I'm Sharvon Woodard, founder of VonWood Ventures, LLC. I've been a Maryland REALTOR® since 1998, and one of the things I've always enjoyed about real estate is helping people feel more comfortable with a process that can feel overwhelming. I started VonWood Ventures to bring that same personal attention to document concierge and residential services.

Through VonWood Ventures Document Concierge Services, I help individuals, families, and businesses with notary services, loan signings, remote online notarization, and apostille assistance. Through VonWood Residential Services, I support rental property owners with tenant placement, lease administration, rent collection, and day-to-day coordination.

My goal is to make it easier for you to know what comes next and who to call when you have a question. I'm based in Baltimore County, Maryland and proudly serve clients throughout the state. I look forward to working with you.`;

/** Founder bio as provided by Sharvon Woodard (round 2: one paragraph per division, consistent business name). */
const founderBio = `Hi, I'm Sharvon Woodard, founder of VonWood Ventures LLC. I've been a Maryland REALTOR® since 1998, and one of the things I've always enjoyed about real estate is helping people feel more comfortable with a process that can feel overwhelming. I started VonWood Ventures LLC to bring that same personal attention to document concierge and residential services.

Through our Document Concierge Services division, I help individuals, families, and businesses with notary services, loan signings, remote online notarization, and apostille assistance.

Through our Residential Services division, I support rental property owners with tenant placement, lease administration, rent collection, and day-to-day coordination.

My goal is to make it easier for you to know what comes next and who to call when you have a question. I'm based in Baltimore County, Maryland and proudly serve clients throughout the state. I look forward to working with you.`;

export const DEFAULT_PAGES: PageContentMap = {
  home: {
    hero: {
      eyebrow: "Maryland-Based Professional Services",
      headingLead: "Maryland Notary, Document &",
      headingHighlight: "Rental Property Services",
      description: "Dependable support for your important documents and your rental property needs, all in one place.",
      primaryLabel: "Request an Appointment",
      primaryHref: appointment,
      secondaryLabel: "Explore Our Services",
      secondaryHref: "#services",
      image: IMG.homeHero,
      mobileImage: "",
      imageAlt: "Bright, welcoming office with a desk, plants, and fresh flowers",
      trust: [
        { label: "Maryland Commissioned Notary", icon: "badge-check" },
        { label: "Licensed Real Estate Professional", icon: "house" },
        { label: "Reliable & Professional Support", icon: "handshake" },
      ],
    },
    divisions: {
      eyebrow: "Our Services",
      heading: "Professional Support for Every Need",
      description: "Explore our two dedicated service divisions and find the right support for your documents or rental property.",
      cards: [
        {
          title: "Document Concierge Services",
          description: "Convenient, professional notary and document support for individuals, families, and businesses.",
          icon: "file-text",
          image: IMG.docCard,
          imageAlt: "Signing a document beside a notary stamp and seal",
          buttonLabel: "View Document Services",
          href: "/document-concierge",
        },
        {
          title: "Residential Services",
          description: "Reliable rental property support for owners, including tenant placement, lease administration, and day-to-day rental coordination.",
          icon: "house",
          image: IMG.resCard,
          imageAlt: "Well-maintained brick home with a landscaped front entrance",
          buttonLabel: "View Rental Property Services",
          href: "/residential-services",
        },
      ],
    },
    about: {
      eyebrow: "Get to Know Us",
      heading: "Professional Service. Personal Attention.",
      body: `VonWood Ventures LLC is a Maryland business founded by Sharvon Woodard, a Maryland commissioned notary and licensed real estate professional.

Through our Document Concierge and Residential Services divisions, we help individuals, families, businesses, and rental property owners find dependable support.

We make it easy to understand your options, request the right service, and know what to expect next.`,
      buttonLabel: "More About Us",
      href: "/about",
      image: IMG.founder,
      imageAlt: "Sharvon Woodard, founder of VonWood Ventures LLC",
    },
    howItWorks: { heading: "How It Works", subtitle: "Requesting a service is simple and straightforward.", steps },
    whyChoose: {
      eyebrow: "Why Choose Us",
      heading: "Dependable Support You Can Trust",
      description: "Every request is handled with care, clear communication, and attention to the details that matter to you.",
      items: [
        { title: "Professional & Reliable Service", description: "Organized, dependable support delivered with professionalism from start to finish.", icon: "shield-check" },
        { title: "Personalized Client Support", description: "We take the time to understand your situation and the support you need.", icon: "heart-handshake" },
        { title: "Convenient Appointment Requests", description: "Request the service you need online in minutes, from any device.", icon: "calendar-plus" },
        { title: "Clear & Transparent Communication", description: "You will know what to expect, what to prepare, and what happens next.", icon: "messages" },
      ],
    },
    testimonials: { eyebrow: "Client Experiences", heading: "What Our Clients Say" },
    cta: {
      heading: "Ready to Get Started?",
      description: "Request an appointment today for professional notary, document, or residential services.",
      buttonLabel: "Request an Appointment",
      href: appointment,
      image: IMG.homeCta,
      imageAlt: "House keys beside a small model home on a warm wooden desk",
    },
    seo: {
      title: "Maryland Notary, Document Concierge & Residential Services",
      description:
        "VonWood Ventures LLC provides mobile notary, document concierge, and rental property support services in Maryland. Request an appointment today.",
    },
  },
  about: {
    hero: {
      heading: "About Us",
      description: "A Maryland-based business committed to providing dependable document and residential support.",
      image: IMG.aboutHero,
      imageAlt: "Elegant workspace with a laptop, pen, and documents",
    },
    founder: {
      eyebrow: "Our Founder",
      name: "Sharvon Woodard",
      role: "Founder, Maryland Commissioned Notary & Licensed Real Estate Professional",
      body: founderBio,
      image: IMG.founder,
      imageAlt: "Sharvon Woodard, founder of VonWood Ventures LLC",
    },
    mission: {
      eyebrow: "Our Mission",
      heading: "Making Professional Support More Accessible",
      description:
        "Our mission is to provide dependable, approachable, and organized support while helping clients understand their options and know what to expect throughout the process.",
    },
    commitment: {
      heading: "Our Commitment",
      items: [
        { title: "Professional & Reliable Service", description: "Every appointment is handled with care, preparation, and professionalism.", icon: "shield-check" },
        { title: "Client-Focused Support", description: "Your needs guide the conversation, and your questions are always welcome.", icon: "users" },
        { title: "A Simple & Convenient Process", description: "Clear steps from your first request to a completed service.", icon: "handshake" },
      ],
    },
    divisions: {
      heading: "Our Service Divisions",
      description: "Two dedicated divisions, one dependable standard of service.",
    },
    cta: {
      heading: "Let's Discuss Your Needs",
      description: "Tell us what you need help with and we will follow up to discuss the next steps.",
      buttonLabel: "Request an Appointment",
      href: appointment,
    },
    seo: {
      title: "About VonWood Ventures LLC | Founder Sharvon Woodard",
      description:
        "Meet Sharvon Woodard, Maryland commissioned notary and licensed real estate professional, and learn how VonWood Ventures LLC supports Maryland clients.",
    },
  },
  "document-concierge": {
    hero: {
      heading: "Document Concierge Services",
      description: "Convenient and professional notary and document support when and where you need it.",
      image: IMG.docHero,
      imageAlt: "Document folder and pen on a marble desk with fresh flowers",
      buttonLabel: "Request an Appointment",
    },
    services: {
      eyebrow: "What We Offer",
      heading: "Our Document Concierge Services",
      description: "From everyday documents to specialized signing needs, we provide dependable, convenient support for individuals and businesses.",
    },
    info: {
      heading: "Professional Document Support",
      body: `We keep every appointment organized and client-focused. Before we meet, we confirm the service you need, what to bring, and any requirements that apply, so there are no surprises on the day.

Whether you are an individual, a family, a small business, a title company, or a real estate professional, you can expect prompt communication and careful attention to detail.`,
      notice:
        "All services are subject to eligibility and applicable requirements. VonWood Ventures LLC does not provide legal advice or prepare legal documents unless separately authorized.",
    },
    loanSigning: {
      eyebrow: "For Title Companies & Lenders",
      heading: "Loan Signing Inquiries",
      body: `Title companies, lenders, and signing services can send loan signing requests directly to VonWood Ventures LLC. Share the signing date and preferred time, the property or signing location, and the number of signers, and we will confirm availability and next steps promptly.

Signing packages and borrower details should be sent through your secure channel after availability is confirmed, not through this website.`,
      buttonLabel: "Request a Loan Signing",
      href: "/contact?service=loan-signing#appointment",
    },
    apostille: {
      eyebrow: "In Plain Language",
      heading: "What Is Apostille Assistance?",
      body: `An apostille is an official certificate that allows a document issued in the United States, such as a birth certificate, diploma, or business record, to be recognized in another country that participates in the Hague Apostille Convention.

Depending on the document, the apostille is issued by the Maryland Secretary of State or another government office. We help you understand what your document may need, organize the paperwork, and coordinate the steps so you know what to expect. We do not issue apostilles or provide legal advice.`,
    },
    cta: {
      heading: "Need Help With Your Documents?",
      description: "Request an appointment and we will follow up to confirm the details and the next steps.",
      buttonLabel: "Request an Appointment",
      href: appointment,
    },
    seo: {
      title: "Document Concierge & Mobile Notary Services in Maryland",
      description:
        "Mobile notary Maryland, remote online notarization, loan signing support, apostille assistance, and administrative document support. Request an appointment.",
    },
  },
  "residential-services": {
    hero: {
      heading: "Residential Services",
      description: "Reliable rental property support for owners who want a hands-on, dependable partner.",
      image: IMG.resHero,
      imageAlt: "Brick residential homes with welcoming front porches",
      buttonLabel: "Request a Property Consultation",
    },
    services: {
      eyebrow: "What We Offer",
      heading: "Rental Property Support Includes",
      description: "A complete support solution for rental property owners in Maryland.",
    },
    highlights: {
      eyebrow: "Most Requested",
      heading: "Key Support for Rental Property Owners",
      description: "The services owners ask about most, handled with organization and clear communication.",
      items: [
        { title: "Tenant Placement", description: "Support coordinating the tenant placement and screening process so your property is ready for the right resident.", icon: "users", serviceSlug: "tenant-placement" },
        { title: "Rent Collection", description: "Assistance coordinating rent collection and related rental administration so payments stay organized.", icon: "coins", serviceSlug: "rent-collection" },
        { title: "Vendor Coordination", description: "Communication and coordination with vendors for repairs and property needs, so you are not chasing details.", icon: "wrench", serviceSlug: "vendor-coordination" },
      ],
    },
    support: {
      eyebrow: "For Property Owners",
      heading: "Your Property. Our Professional Support.",
      description:
        "We help rental property owners stay organized and manage everyday responsibilities through dependable, professional residential support.\n\nKeep your property moving smoothly with reliable, organized, and professional help.",
      buttonLabel: "Request a Property Consultation",
      image: IMG.resSupport,
      imageAlt: "Well-maintained brick rental home with a landscaped walkway",
    },
    cta: {
      heading: "Let's Discuss Your Rental Property Needs",
      description: "Request a property consultation and we will follow up to understand your property and goals.",
      buttonLabel: "Request a Property Consultation",
      href: appointment,
    },
    seo: {
      title: "Rental Property Support & Residential Services in Maryland",
      description:
        "Residential services Maryland: tenant placement and screening, lease administration, rent collection, inspections, and vendor coordination for rental owners.",
    },
  },
  contact: {
    hero: {
      heading: "Contact Us",
      description: "Have a question or ready to request a service? We're here to help and look forward to working with you.",
      image: IMG.contactHero,
      imageAlt: "Bright, welcoming client lounge with soft seating",
    },
    info: {
      heading: "Get in Touch",
      description: "Call, email, or send an appointment request. We will respond to discuss availability and the next steps.",
    },
    form: {
      heading: "Request an Appointment",
      intro: "Select a service and share your contact details. Fields marked * are required.",
      buttonLabel: "Submit Request",
      notice:
        "Submitting this form is an appointment request and does not confirm an appointment. Our team will contact you to discuss availability and the next steps.",
      privacy:
        "Your information is used only to respond to your request. Please do not include ID numbers, financial account details, or other sensitive information.",
      successMessage:
        "Thank you for your appointment request! We have received your information and will contact you to discuss your service needs and the next steps.",
    },
    seo: {
      title: "Contact VonWood Ventures LLC | Request an Appointment",
      description:
        "Request a notary, document concierge, or residential service appointment in Maryland. Call (410) 357-1195 or submit an appointment request online.",
    },
  },
};

export const DEFAULT_SETTINGS: SiteSettingsData = {
  brand: { businessName: "VonWood Ventures LLC", logo: "/images/site/logo-vonwood-ventures.webp", favicon: "", ogImage: IMG.og },
  contact: {
    phone: "(410) 357-1195",
    email: "signings@vonwoodventuresllc.com",
    serviceArea: "Maryland",
    appointmentAvailability: "Available by Request",
  },
  socialLinks: {
    facebook: "https://www.facebook.com/people/VonWood-Ventures-LLC/61594298288595/",
    instagram: "https://www.instagram.com/vonwoodventures/",
  },
  globalCTA: { label: "Request an Appointment", href: appointment },
  footer: {
    description:
      "Professional document concierge and residential services for individuals, families, businesses, and rental property owners across Maryland.",
    copyright: "VonWood Ventures LLC. All rights reserved.",
  },
};

/** Values from the first draft, used by `npm run apply-revisions` to update untouched content only. */
export const DRAFT1_FACEBOOK = "https://www.facebook.com/share/1FVERvG21F/?mibextid=wwXIfr";

export const DEFAULT_SERVICES: {
  title: string;
  slug: string;
  division: Division;
  description: string;
  icon: string;
}[] = [
  { title: "Mobile & General Notary Services", slug: "mobile-notary", division: "document-concierge", icon: "pen-line", description: "Professional notary support for individuals, families, and businesses, with mobile appointment options available by request." },
  { title: "Remote Online Notarization", slug: "remote-online-notarization", division: "document-concierge", icon: "laptop", description: "Convenient remote online notarization support for eligible documents, subject to applicable requirements." },
  { title: "Loan Signing Support", slug: "loan-signing", division: "document-concierge", icon: "file-signature", description: "Organized and professional support for loan signing appointments involving relevant real estate and lending documents." },
  { title: "Apostille Assistance", slug: "apostille-assistance", division: "document-concierge", icon: "globe", description: "Administrative assistance with understanding and coordinating the apostille process for eligible documents." },
  { title: "Administrative Document Support", slug: "administrative-document-support", division: "document-concierge", icon: "folder-open", description: "Dependable organizational and administrative support for everyday document-related needs." },
  { title: "I-9 Employment Verification Assistance", slug: "i9-verification", division: "document-concierge", icon: "id-card", description: "Employment verification assistance when designated as an authorized representative by an employer." },
  { title: "Tenant Placement & Screening", slug: "tenant-placement", division: "residential-services", icon: "users", description: "Support with coordinating tenant placement and screening processes for rental property owners." },
  { title: "Lease Administration", slug: "lease-administration", division: "residential-services", icon: "file-text", description: "Organized administrative support for lease-related processes and rental documentation." },
  { title: "Rent Collection", slug: "rent-collection", division: "residential-services", icon: "coins", description: "Assistance with coordinating rent collection and related rental administration." },
  { title: "Property Inspections", slug: "property-inspections", division: "residential-services", icon: "search-check", description: "Support with coordinating property inspections and documenting property conditions." },
  { title: "Vendor Coordination", slug: "vendor-coordination", division: "residential-services", icon: "wrench", description: "Assistance with communicating and coordinating with vendors for property-related needs." },
  { title: "Day-to-Day Rental Coordination", slug: "rental-coordination", division: "residential-services", icon: "house", description: "Dependable administrative and operational support for everyday rental property needs." },
];

export const DIVISION_LABELS: Record<Division, string> = {
  "document-concierge": "Document Concierge Services",
  "residential-services": "Residential Services",
};

export const GENERAL_INQUIRY = { slug: "general-inquiry", title: "General Inquiry" };
