"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { bannerSchema } from "@/schemas/product";

function fail(msg: string): never {
  redirect(`/admin/banners?error=${encodeURIComponent(msg)}`);
}

export async function saveBanner(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const parsed = bannerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) fail(parsed.error.issues[0]?.message ?? "Invalid input");
  const idRaw = String(formData.get("id") ?? "");
  const { error } = idRaw
    ? await supabase.from("banners").update(parsed.data).eq("id", z.string().uuid().parse(idRaw))
    : await supabase.from("banners").insert(parsed.data);
  if (error) fail("Could not save banner.");
  revalidatePath("/", "layout");
  redirect("/admin/banners?ok=Saved");
}

export async function deleteBanner(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const id = z.string().uuid().parse(formData.get("id"));
  const { error } = await supabase.from("banners").delete().eq("id", id);
  if (error) fail("Could not delete banner.");
  revalidatePath("/", "layout");
  redirect("/admin/banners?ok=Deleted");
}
