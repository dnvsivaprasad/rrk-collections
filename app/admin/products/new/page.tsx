import { PageTitle } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/auth";
import type { Taxonomy } from "@/types";

export default async function NewProduct() {
  const { supabase } = await requireAdmin();
  const [{ data: cats }, { data: cols }] = await Promise.all([
    supabase.from("categories").select("id,name,slug,description,image_path,sort_order,is_active").order("sort_order"),
    supabase.from("collections").select("id,name,slug,description,image_path,sort_order,is_active").order("sort_order"),
  ]);
  return (
    <>
      <PageTitle>Add product</PageTitle>
      <ProductForm categories={(cats ?? []) as Taxonomy[]} collections={(cols ?? []) as Taxonomy[]} />
    </>
  );
}
