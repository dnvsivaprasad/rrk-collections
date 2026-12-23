// Central business configuration. Values here are defaults; most can be overridden
// from the admin Store Settings page (stored in the store_settings table).
export const siteConfig = {
  name: "RRK Collections",
  tagline: "Sarees for every celebration",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://rrkcollections.com",
  whatsappNumber: "+919494233756",
  currency: "INR",
  locale: "en-IN",
  announcement: "Enquire on WhatsApp for availability and personal assistance",
  pageSize: 12,
} as const;

export const staticPages = {
  about: { title: "About RRK Collections", settingKey: "page_about" },
  contact: { title: "Contact Us", settingKey: "page_contact" },
  "privacy-policy": { title: "Privacy Policy", settingKey: "policy_privacy" },
  "shipping-policy": { title: "Shipping Policy", settingKey: "policy_shipping" },
  "return-refund-policy": { title: "Return and Refund Policy", settingKey: "policy_returns" },
  "terms-and-conditions": { title: "Terms and Conditions", settingKey: "policy_terms" },
} as const;
export type StaticPageSlug = keyof typeof staticPages;

export interface SettingField {
  key: string;
  label: string;
  type: "text" | "textarea";
  max: number;
}
export const settingFields: SettingField[] = [
  { key: "whatsapp_number", label: "Business WhatsApp number (with country code)", type: "text", max: 20 },
  { key: "announcement", label: "Announcement bar text", type: "text", max: 200 },
  { key: "contact_email", label: "Contact email", type: "text", max: 120 },
  { key: "contact_phone", label: "Contact phone", type: "text", max: 40 },
  { key: "address", label: "Business address", type: "textarea", max: 500 },
  { key: "instagram_url", label: "Instagram URL", type: "text", max: 300 },
  { key: "facebook_url", label: "Facebook URL", type: "text", max: 300 },
  { key: "shipping_info", label: "Shipping information (shown on product pages)", type: "textarea", max: 1000 },
  { key: "page_about", label: "About page content", type: "textarea", max: 8000 },
  { key: "page_contact", label: "Contact page intro", type: "textarea", max: 2000 },
  { key: "policy_privacy", label: "Privacy Policy (needs business approval)", type: "textarea", max: 20000 },
  { key: "policy_shipping", label: "Shipping Policy (needs business approval)", type: "textarea", max: 20000 },
  { key: "policy_returns", label: "Return and Refund Policy (needs business approval)", type: "textarea", max: 20000 },
  { key: "policy_terms", label: "Terms and Conditions (needs business approval)", type: "textarea", max: 20000 },
];
