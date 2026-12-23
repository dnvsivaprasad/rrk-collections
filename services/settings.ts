import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { siteConfig } from "@/lib/config";
import type { StoreSettings } from "@/types";

export const getSettings = cache(async (): Promise<StoreSettings> => {
  const { data } = await createPublicClient().from("store_settings").select("key,value");
  const out: StoreSettings = {};
  for (const row of (data ?? []) as { key: string; value: unknown }[]) {
    out[row.key] = typeof row.value === "string" ? row.value : JSON.stringify(row.value);
  }
  return out;
});

export function whatsappNumber(settings: StoreSettings): string {
  return settings.whatsapp_number || siteConfig.whatsappNumber;
}
