export const siteConfig = {
  name: "PS360 Consulting",
  legalName: "PS360 Consulting",
  tagline: "Customer Experience & Success Consulting",
  description:
    "Transform your customer experience with PS360 Consulting. Expert CX strategy, customer success management, and support operations consulting services.",
  shortDescription:
    "Customer experience and customer success consulting — CX strategy, customer success management, and support operations.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://ps360.in",
  foundingYear: "2020",
  locale: "en-IN",

  contact: {
    email: "hello@ps360.in",
    location: "Based in India, serving clients globally",
    addressCountry: "IN",
    // Optional direct-contact channels. Leave empty to hide the
    // click-to-call / WhatsApp buttons; fill in to enable them.
    phoneDisplay: "",
    phoneE164: "",
    whatsapp: "",
  },

  analytics: {
    ga4Id: "G-NQ7NRH7XNY",
  },

  forms: {
    // reCAPTCHA 2 site key. Empty disables the captcha everywhere and the
    // forms fall back to the honeypot alone. Must match SITE_RECAPTCHA_KEY in
    // the Netlify environment, which is what Netlify verifies against.
    recaptchaSiteKey: process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ?? "",
  },

  social: {
    linkedin: "https://www.linkedin.com/company/ps360-consulting",
  },

  nav: [
    { label: "Services", href: "/services" },
    { label: "Diagnostic", href: "/diagnostic" },
    { label: "Case Studies", href: "/case-studies" },
    { label: "About", href: "/about" },
    { label: "Insights", href: "/blog" },
    { label: "Contact", href: "/contact" },
  ],

  // Keep these factual — replace with real client metrics only once you
  // can substantiate them.
  stats: [
    { value: "2020", label: "Founded" },
    { value: "6", label: "Post-sales practice areas" },
    { value: "Global", label: "Clients served, from India" },
    { value: "24 hrs", label: "Response time on every inquiry" },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
