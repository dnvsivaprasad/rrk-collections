import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ProductSummary } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function effectivePrice(p: Pick<ProductSummary, "regular_price" | "offer_price">): number {
  return p.offer_price !== null && p.offer_price < p.regular_price ? p.offer_price : p.regular_price;
}

export function discountPercent(p: Pick<ProductSummary, "regular_price" | "offer_price">): number | null {
  if (p.offer_price === null || p.offer_price >= p.regular_price || p.regular_price <= 0) return null;
  return Math.round(((p.regular_price - p.offer_price) / p.regular_price) * 100);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function publicUrl(bucket: string, path: string): string {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`;
}

export function sortedImages<T extends { sort_order: number; is_primary: boolean }>(images: T[] | null | undefined): T[] {
  return [...(images ?? [])].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order);
}
