"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { settingFields } from "@/lib/config";
import { whatsappNumberSchema } from "@/schemas/product";

function fail(msg: string): never {
  redirect(`/admin/settings?error=${encodeURIComponent(msg)}`);
}

export async function saveSettings(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const rows: { key: string; value: string; is_public: boolean }[] = [];
  for (const f of settingFields) {
    let value = String(formData.get(f.key) ?? "").trim();
    if (value.length > f.max) fail(`"${f.label}" is too long (max ${f.max} characters).`);
    if (f.key === "whatsapp_number" && value) {
      const n = whatsappNumberSchema.safeParse(value);
      if (!n.success) fail("Enter a valid WhatsApp number with country code, e.g. +919494233756.");
      value = n.data;
    }
    if ((f.key === "instagram_url" || f.key === "facebook_url") && value && !/^https:\/\//.test(value)) fail(`"${f.label}" must start with https://`);
    rows.push({ key: f.key, value, is_public: true });
  }
  const { error } = await supabase.from("store_settings").upsert(rows, { onConflict: "key" });
  if (error) fail("Could not save settings.");
  revalidatePath("/", "layout");
  redirect("/admin/settings?ok=Settings saved");
}
