"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { productSchema } from "@/schemas/product";
import type { ActionState } from "@/types";

const uuid = z.string().uuid();
const BUCKET = "product-images";

function friendly(err: { code?: string; message: string }): string {
  return err.code === "23505" ? "That slug or product ID already exists. Choose a different slug." : "Could not save. Please try again.";
}
function refresh() {
  revalidatePath("/", "layout");
}

export async function saveProduct(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const idRaw = String(formData.get("id") ?? "");
  const id = idRaw ? uuid.safeParse(idRaw) : null;
  if (id && !id.success) return { error: "Invalid product." };

  const parsed = productSchema.safeParse({
    ...Object.fromEntries(formData),
    categoryIds: formData.getAll("categoryIds"),
    collectionIds: formData.getAll("collectionIds"),
  });
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };

  const { categoryIds, collectionIds, ...fields } = parsed.data;
  const payload = { ...fields, slug: fields.slug || slugify(fields.name) };
  if (!payload.slug) return { error: "Could not create a slug from the name. Enter one manually.", fieldErrors: { slug: ["Required"] } };

  let productId: string;
  if (id?.success) {
    const { error } = await supabase.from("products").update(payload).eq("id", id.data);
    if (error) return { error: friendly(error) };
    productId = id.data;
  } else {
    const { data, error } = await supabase.from("products").insert(payload).select("id").single();
    if (error || !data) return { error: friendly(error ?? { message: "" }) };
    productId = data.id as string;
  }

  // Many-to-many sync (delete + insert). Not atomic; a failure leaves the previous links partially updated.
  const del1 = await supabase.from("product_categories").delete().eq("product_id", productId);
  const del2 = await supabase.from("product_collections").delete().eq("product_id", productId);
  if (del1.error || del2.error) return { error: "Saved, but category/collection links could not be updated." };
  if (categoryIds.length) {
    const { error } = await supabase.from("product_categories").insert(categoryIds.map((category_id) => ({ product_id: productId, category_id })));
    if (error) return { error: "Saved, but categories could not be linked." };
  }
  if (collectionIds.length) {
    const { error } = await supabase.from("product_collections").insert(collectionIds.map((collection_id) => ({ product_id: productId, collection_id })));
    if (error) return { error: "Saved, but collections could not be linked." };
  }

  refresh();
  redirect(`/admin/products/${productId}?ok=Product saved`);
}

export async function setProductStatus(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const id = uuid.safeParse(formData.get("id"));
  const status = z.enum(["draft", "published", "archived"]).safeParse(formData.get("status"));
  if (!id.success || !status.success) redirect("/admin/products?error=Invalid request");
  const { error } = await supabase.from("products").update({ status: status.data }).eq("id", id.data);
  if (error) redirect("/admin/products?error=Could not update status");
  refresh();
  redirect("/admin/products?ok=Status updated");
}

export async function deleteProduct(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const id = uuid.safeParse(formData.get("id"));
  if (!id.success) redirect("/admin/products?error=Invalid request");
  const { data: imgs } = await supabase.from("product_images").select("storage_path").eq("product_id", id.data);
  const paths = ((imgs ?? []) as { storage_path: string }[]).map((i) => i.storage_path);
  if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
  const { error } = await supabase.from("products").delete().eq("id", id.data);
  if (error) redirect("/admin/products?error=Could not delete product");
  refresh();
  redirect("/admin/products?ok=Product deleted");
}

// ---------- images (files are uploaded straight from the browser to Storage; these only record them) ----------
export async function addProductImage(productId: string, storagePath: string): Promise<{ error?: string }> {
  const { supabase } = await requireAdmin();
  if (!uuid.safeParse(productId).success) return { error: "Invalid product." };
  if (!storagePath.startsWith(`${productId}/`) || storagePath.includes("..")) return { error: "Invalid image path." };

  const { data: product } = await supabase.from("products").select("name").eq("id", productId).single();
  const { data: existing } = await supabase.from("product_images").select("sort_order,is_primary").eq("product_id", productId);
  const rows = (existing ?? []) as { sort_order: number; is_primary: boolean }[];
  const next = rows.reduce((m, r) => Math.max(m, r.sort_order), -1) + 1;
  const { error } = await supabase.from("product_images").insert({
    product_id: productId,
    storage_path: storagePath,
    alt_text: (product?.name as string | undefined) ?? null,
    sort_order: next,
    is_primary: !rows.some((r) => r.is_primary),
  });
  if (error) return { error: "Could not record image." };
  refresh();
  return {};
}

export async function setPrimaryImage(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const imageId = uuid.safeParse(formData.get("imageId"));
  const productId = uuid.safeParse(formData.get("productId"));
  if (!imageId.success || !productId.success) return;
  await supabase.from("product_images").update({ is_primary: false }).eq("product_id", productId.data);
  await supabase.from("product_images").update({ is_primary: true }).eq("id", imageId.data).eq("product_id", productId.data);
  refresh();
}

export async function moveImage(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const imageId = uuid.safeParse(formData.get("imageId"));
  const productId = uuid.safeParse(formData.get("productId"));
  const dir = formData.get("direction") === "up" ? -1 : 1;
  if (!imageId.success || !productId.success) return;
  const { data } = await supabase.from("product_images").select("id").eq("product_id", productId.data).order("sort_order").order("created_at");
  const ids = ((data ?? []) as { id: string }[]).map((r) => r.id);
  const i = ids.indexOf(imageId.data);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  await Promise.all(ids.map((id, order) => supabase.from("product_images").update({ sort_order: order }).eq("id", id)));
  refresh();
}

export async function deleteImage(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const imageId = uuid.safeParse(formData.get("imageId"));
  const productId = uuid.safeParse(formData.get("productId"));
  if (!imageId.success || !productId.success) return;
  const { data: img } = await supabase.from("product_images").select("storage_path,is_primary").eq("id", imageId.data).eq("product_id", productId.data).maybeSingle();
  if (!img) return;
  await supabase.storage.from(BUCKET).remove([img.storage_path as string]);
  await supabase.from("product_images").delete().eq("id", imageId.data);
  if (img.is_primary) {
    const { data: first } = await supabase.from("product_images").select("id").eq("product_id", productId.data).order("sort_order").limit(1);
    const firstId = (first as { id: string }[] | null)?.[0]?.id;
    if (firstId) await supabase.from("product_images").update({ is_primary: true }).eq("id", firstId);
  }
  refresh();
}
