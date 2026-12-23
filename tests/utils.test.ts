import { describe, expect, it } from "vitest";
import { discountPercent, effectivePrice, slugify } from "@/lib/utils";

describe("utils", () => {
  it("computes discount and effective price", () => {
    expect(discountPercent({ regular_price: 1000, offer_price: 750 })).toBe(25);
    expect(effectivePrice({ regular_price: 1000, offer_price: 750 })).toBe(750);
  });
  it("ignores invalid offers", () => {
    expect(discountPercent({ regular_price: 1000, offer_price: 1200 })).toBeNull();
    expect(effectivePrice({ regular_price: 1000, offer_price: null })).toBe(1000);
  });
  it("slugifies", () => {
    expect(slugify("Royal Maroon Kanchipuram Silk Saree!")).toBe("royal-maroon-kanchipuram-silk-saree");
  });
});
