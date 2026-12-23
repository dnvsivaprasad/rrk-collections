import { describe, expect, it } from "vitest";
import { bannerSchema, enquirySchema, productSchema } from "@/schemas/product";

const base = { name: "Test Saree", slug: "", description: "", fabric: "", colour: "", occasion: "", saree_length: "", blouse_details: "", work_details: "", regular_price: "5000", offer_price: "", stock_quantity: "1", availability: "in_stock", status: "draft", categoryIds: [], collectionIds: [] };

describe("schemas", () => {
  it("accepts a valid product and treats empty offer as null", () => {
    const r = productSchema.safeParse(base);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.offer_price).toBeNull();
  });
  it("rejects offer price above regular price", () => {
    expect(productSchema.safeParse({ ...base, offer_price: "6000" }).success).toBe(false);
  });
  it("rejects unsafe banner urls", () => {
    const b = { title: "Sale", description: "", image_path: "a.webp", sort_order: "0" };
    expect(bannerSchema.safeParse({ ...b, destination_url: "javascript:alert(1)" }).success).toBe(false);
    expect(bannerSchema.safeParse({ ...b, destination_url: "//evil.com" }).success).toBe(false);
    expect(bannerSchema.safeParse({ ...b, destination_url: "/products" }).success).toBe(true);
  });
  it("requires productId for product clicks", () => {
    expect(enquirySchema.safeParse({ eventType: "product_whatsapp_click" }).success).toBe(false);
    expect(enquirySchema.safeParse({ eventType: "wishlist_whatsapp_click", productCount: 3 }).success).toBe(true);
  });
});
