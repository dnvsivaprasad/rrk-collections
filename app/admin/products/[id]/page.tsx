import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Notice, PageTitle } from "@/components/admin/ui";
import { ProductForm, type AdminProductRow } from "@/components/admin/ProductForm";
import { ProductImageManager } from "@/components/admin/ProductImageManager";
import { requireAdmin } from "@/lib/auth";
import type { Taxonomy } from "@/types";

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const { ok } = await searchParams;
  const { supabase } = await requireAdmin();
  const [{ data: product }, { data: cats }, { data: cols }, { data: pc }, { data: pcol }, { data: images }] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).maybeSingle(),
    supabase.from("categories").select("id,name,slug,description,image_path,sort_order,is_active").order("sort_order"),
    supabase.from("collections").select("id,name,slug,description,image_path,sort_order,is_active").order("sort_order"),
    supabase.from("product_categories").select("category_id").eq("product_id", id),
    supabase.from("product_collections").select("collection_id").eq("product_id", id),
    supabase.from("product_images").select("id,storage_path,alt_text,sort_order,is_primary").eq("product_id", id),
  ]);
  if (!product) notFound();
  const row = product as AdminProductRow;
  return (
    <div className="space-y-8">
      <PageTitle action={row.status === "published" ? <Link href={`/products/${row.slug}`} className="text-sm text-burgundy underline" target="_blank">View on store</Link> : undefined}>Edit: {row.name}</PageTitle>
      <Notice ok={ok} />
      <ProductForm
        product={row}
        categories={(cats ?? []) as Taxonomy[]}
        collections={(cols ?? []) as Taxonomy[]}
        categoryIds={((pc ?? []) as { category_id: string }[]).map((r) => r.category_id)}
        collectionIds={((pcol ?? []) as { collection_id: string }[]).map((r) => r.collection_id)}
      />
      <ProductImageManager productId={row.id} images={(images ?? []) as { id: string; storage_path: string; alt_text: string | null; sort_order: number; is_primary: boolean }[]} />
    </div>
  );
}
