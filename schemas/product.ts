import { z } from "zod";

export const slugRe = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v));
const checkbox = z.preprocess((v) => v === "on" || v === "true", z.boolean());

export const productSchema = z
  .object({
    name: z.string().trim().min(2, "Name is required").max(200),
    slug: z.union([z.literal(""), z.string().trim().toLowerCase().max(200).regex(slugRe, "Use lowercase letters, numbers and hyphens")]),
    description: text(5000),
    fabric: text(100),
    colour: text(60),
    occasion: text(100),
    saree_length: text(60),
    blouse_details: text(500),
    work_details: text(1000),
    regular_price: z.coerce.number().min(0).max(10_000_000),
    offer_price: z.preprocess((v) => (v === "" || v == null ? null : v), z.coerce.number().min(0).max(10_000_000).nullable()),
    stock_quantity: z.coerce.number().int().min(0).max(100000),
    availability: z.enum(["in_stock", "out_of_stock", "made_to_order"]),
    status: z.enum(["draft", "published", "archived"]),
    is_featured: checkbox,
    is_new_arrival: checkbox,
    is_best_seller: checkbox,
    categoryIds: z.array(z.string().uuid()),
    collectionIds: z.array(z.string().uuid()),
  })
  .refine((d) => d.offer_price === null || d.offer_price <= d.regular_price, {
    path: ["offer_price"],
    message: "Offer price cannot exceed regular price",
  });

export const taxonomySchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.union([z.literal(""), z.string().trim().toLowerCase().max(120).regex(slugRe, "Invalid slug")]),
  description: text(1000),
  image_path: text(300),
  sort_order: z.coerce.number().int().min(0).max(100000),
  is_active: checkbox,
});

export const bannerSchema = z.object({
  title: z.string().trim().min(2).max(150),
  description: text(500),
  image_path: z.string().trim().min(1, "Upload a banner image").max(300),
  destination_url: z
    .string()
    .trim()
    .max(500)
    .transform((v) => (v === "" ? null : v))
    .refine((v) => v === null || /^\/(?!\/)/.test(v) || /^https:\/\//.test(v), "Use a path like /products or an https:// URL"),
  sort_order: z.coerce.number().int().min(0).max(100000),
  is_active: checkbox,
});

export const enquirySchema = z
  .object({
    eventType: z.enum(["product_whatsapp_click", "wishlist_whatsapp_click"]),
    productId: z.string().uuid().optional(),
    productCount: z.number().int().min(1).max(100).default(1),
    sessionId: z.string().max(64).optional(),
  })
  .refine((d) => d.eventType !== "product_whatsapp_click" || !!d.productId, { message: "productId required" });

export const whatsappNumberSchema = z
  .string()
  .transform((v) => v.replace(/[\s-]/g, ""))
  .refine((v) => /^\+?[0-9]{8,15}$/.test(v), "Enter a valid number with country code");
