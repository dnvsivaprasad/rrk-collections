import { createPublicClient } from "@/lib/supabase/public";
import { siteConfig } from "@/lib/config";
import type { ProductDetail, ProductSummary } from "@/types";

import { PRODUCT_SELECT } from "./product-select";

export interface ProductFilters {
  q?: string;
  category?: string;
  collection?: string;
  minPrice?: number;
  maxPrice?: number;
  colour?: string;
  fabric?: string;
  occasion?: string;
  availability?: string;
  sort?: string;
  page?: number;
}

export async function listProducts(f: ProductFilters): Promise<{ products: ProductSummary[]; total: number; page: number; pageSize: number }> {
  const pageSize = siteConfig.pageSize;
  const page = Math.max(1, f.page ?? 1);
  const from = (page - 1) * pageSize;

  let select = PRODUCT_SELECT;
  if (f.category) select += ",product_categories!inner(categories!inner(slug))";
  if (f.collection) select += ",product_collections!inner(collections!inner(slug))";

  let query = createPublicClient().from("products").select(select, { count: "exact" }).eq("status", "published");
  if (f.category) query = query.eq("product_categories.categories.slug", f.category);
  if (f.collection) query = query.eq("product_collections.collections.slug", f.collection);
  if (f.q) {
    const safe = f.q.replace(/[^\p{L}\p{N}\s-]/gu, "").trim().slice(0, 80);
    if (safe) query = query.or(`name.ilike.%${safe}%,sku.ilike.%${safe}%`);
  }
  if (f.minPrice !== undefined) query = query.gte("regular_price", f.minPrice);
  if (f.maxPrice !== undefined) query = query.lte("regular_price", f.maxPrice);
  if (f.colour) query = query.eq("colour", f.colour);
  if (f.fabric) query = query.eq("fabric", f.fabric);
  if (f.occasion) query = query.eq("occasion", f.occasion);
  if (f.availability) query = query.eq("availability", f.availability);

  switch (f.sort) {
    case "price_asc":
      query = query.order("regular_price", { ascending: true });
      break;
    case "price_desc":
      query = query.order("regular_price", { ascending: false });
      break;
    case "popular":
      query = query.order("wishlist_count", { ascending: false }).order("created_at", { ascending: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  const { data, count } = await query.range(from, from + pageSize - 1);
  return { products: (data ?? []) as unknown as ProductSummary[], total: count ?? 0, page, pageSize };
}

export async function getFlagProducts(flag: "is_featured" | "is_new_arrival" | "is_best_seller", limit = 8): Promise<ProductSummary[]> {
  const { data } = await createPublicClient()
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("status", "published")
    .eq(flag, true)
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as unknown as ProductSummary[];
}

export async function getCollectionProducts(slug: string, limit = 8): Promise<ProductSummary[]> {
  const { data } = await createPublicClient()
    .from("products")
    .select(`${PRODUCT_SELECT},product_collections!inner(collections!inner(slug))`)
    .eq("status", "published")
    .eq("product_collections.collections.slug", slug)
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as unknown as ProductSummary[];
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  const { data } = await createPublicClient()
    .from("products")
    .select(`${PRODUCT_SELECT},description,saree_length,blouse_details,work_details,stock_quantity,status,updated_at,product_categories(categories(name,slug))`)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return (data as unknown as ProductDetail | null) ?? null;
}

export async function getFilterOptions(): Promise<{ colours: string[]; fabrics: string[]; occasions: string[] }> {
  const { data } = await createPublicClient().from("products").select("colour,fabric,occasion").eq("status", "published").limit(2000);
  const rows = (data ?? []) as { colour: string | null; fabric: string | null; occasion: string | null }[];
  const uniq = (key: "colour" | "fabric" | "occasion") =>
    Array.from(new Set(rows.map((r) => r[key]).filter((v): v is string => !!v))).sort((a, b) => a.localeCompare(b));
  return { colours: uniq("colour"), fabrics: uniq("fabric"), occasions: uniq("occasion") };
}

export async function getPublishedSlugs(): Promise<{ slug: string; updated_at: string }[]> {
  const { data } = await createPublicClient().from("products").select("slug,updated_at").eq("status", "published").limit(5000);
  return (data ?? []) as { slug: string; updated_at: string }[];
}
