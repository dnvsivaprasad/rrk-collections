import { describe, expect, it } from "vitest";
import { buildProductMessage, buildWhatsAppUrl, buildWishlistMessage, type EnquiryProduct } from "@/lib/whatsapp";

const p: EnquiryProduct = { name: "Royal Maroon Kanchipuram Silk Saree", sku: "RRK0001", slug: "royal-maroon-silk-saree", regular_price: 6999, offer_price: 4999, colour: "Maroon", fabric: "Kanchipuram Silk" };

describe("whatsapp", () => {
  it("builds an official click-to-chat url with digits only", () => {
    const url = buildWhatsAppUrl("+91 94942 33756", "Hi there & welcome");
    expect(url).toBe("https://wa.me/919494233756?text=Hi%20there%20%26%20welcome");
  });
  it("includes all product fields and the offer price", () => {
    const m = buildProductMessage(p, "https://rrkcollections.com/");
    expect(m).toContain("Product: Royal Maroon Kanchipuram Silk Saree");
    expect(m).toContain("Product ID: RRK0001");
    expect(m).toContain("4,999");
    expect(m).toContain("Colour: Maroon");
    expect(m).toContain("Fabric: Kanchipuram Silk");
    expect(m).toContain("Product Link: https://rrkcollections.com/products/royal-maroon-silk-saree");
  });
  it("omits missing colour and fabric", () => {
    const m = buildProductMessage({ ...p, colour: null, fabric: null }, "https://x.in");
    expect(m).not.toContain("Colour:");
    expect(m).not.toContain("Fabric:");
  });
  it("lists every wishlist product", () => {
    const m = buildWishlistMessage([p, { ...p, sku: "RRK0002", slug: "b", name: "B" }], "https://x.in");
    expect(m).toContain("1. Royal Maroon");
    expect(m).toContain("2. B");
    expect(m).toContain("RRK0002");
  });
});
