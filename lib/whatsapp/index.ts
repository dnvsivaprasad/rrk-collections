import { formatINR, effectivePrice } from "@/lib/utils";

export interface EnquiryProduct {
  name: string;
  sku: string;
  slug: string;
  regular_price: number;
  offer_price: number | null;
  colour?: string | null;
  fabric?: string | null;
}

/** Official click-to-chat format: https://wa.me/<digits only>?text=<urlencoded> */
export function buildWhatsAppUrl(number: string, message: string): string {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function productUrl(siteUrl: string, slug: string): string {
  return `${siteUrl.replace(/\/$/, "")}/products/${slug}`;
}

export function buildProductMessage(p: EnquiryProduct, siteUrl: string): string {
  const lines = [
    "Hello RRK Collections!",
    "",
    "I am interested in the following saree:",
    "",
    `Product: ${p.name}`,
    `Product ID: ${p.sku}`,
    `Price: ${formatINR(effectivePrice(p))}`,
  ];
  if (p.colour) lines.push(`Colour: ${p.colour}`);
  if (p.fabric) lines.push(`Fabric: ${p.fabric}`);
  lines.push("", "Please share more details and availability.", "", `Product Link: ${productUrl(siteUrl, p.slug)}`);
  return lines.join("\n");
}

export function buildWishlistMessage(items: EnquiryProduct[], siteUrl: string): string {
  const lines = ["Hello RRK Collections!", "", "I am interested in the following sarees:", ""];
  items.forEach((p, i) => {
    lines.push(
      `${i + 1}. ${p.name}`,
      `   Product ID: ${p.sku}`,
      `   Price: ${formatINR(effectivePrice(p))}`,
      `   Link: ${productUrl(siteUrl, p.slug)}`,
      "",
    );
  });
  lines.push("Please share more details and availability.");
  return lines.join("\n");
}
