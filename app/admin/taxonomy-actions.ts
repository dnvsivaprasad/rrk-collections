"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { taxonomySchema } from "@/schemas/product";

const tableSchema = z.enum(["categories", "collections"]);

function fail(path: string, msg: string): never {
  redirect(`${path}?error=${encodeURIComponent(msg)}`);
}

export async function saveTaxonomy(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const table = tableSchema.parse(formData.get("table"));
  const back = `/admin/${table}`;
  const parsed = taxonomySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) fail(back, parsed.error.issues[0]?.message ?? "Invalid input");

  const idRaw = String(formData.get("id") ?? "");
  const payload = { ...parsed.data, slug: parsed.data.slug || slugify(parsed.data.name) };
  if (!payload.slug) fail(back, "Enter a slug.");

  const { error } = idRaw
    ? await supabase.from(table).update(payload).eq("id", z.string().uuid().parse(idRaw))
    : await supabase.from(table).insert(payload);
  if (error) fail(back, error.code === "23505" ? "That slug is already used." : "Could not save.");
  revalidatePath("/", "layout");
  redirect(`${back}?ok=${encodeURIComponent("Saved")}`);
}

export async function deleteTaxonomy(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const table = tableSchema.parse(formData.get("table"));
  const id = z.string().uuid().parse(formData.get("id"));
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) fail(`/admin/${table}`, "Could not delete.");
  revalidatePath("/", "layout");
  redirect(`/admin/${table}?ok=${encodeURIComponent("Deleted")}`);
}
