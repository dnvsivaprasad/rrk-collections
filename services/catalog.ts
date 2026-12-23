import { createPublicClient } from "@/lib/supabase/public";
import type { Banner, Taxonomy } from "@/types";

export async function getActiveCategories(): Promise<Taxonomy[]> {
  const { data } = await createPublicClient()
    .from("categories")
    .select("id,name,slug,description,image_path,sort_order,is_active")
    .eq("is_active", true)
    .order("sort_order");
  return (data ?? []) as Taxonomy[];
}

export async function getActiveCollections(): Promise<Taxonomy[]> {
  const { data } = await createPublicClient()
    .from("collections")
    .select("id,name,slug,description,image_path,sort_order,is_active")
    .eq("is_active", true)
    .order("sort_order");
  return (data ?? []) as Taxonomy[];
}

export async function getActiveBanners(): Promise<Banner[]> {
  const { data } = await createPublicClient()
    .from("banners")
    .select("id,title,description,image_path,destination_url,sort_order,is_active")
    .eq("is_active", true)
    .order("sort_order");
  return (data ?? []) as Banner[];
}
