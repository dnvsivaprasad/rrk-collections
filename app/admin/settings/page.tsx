import { Field, inputCls, Notice, PageTitle, textareaCls } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";
import { settingFields, siteConfig } from "@/lib/config";
import { saveSettings } from "./actions";

export default async function AdminSettings({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("store_settings").select("key,value");
  const values: Record<string, string> = {};
  for (const r of (data ?? []) as { key: string; value: unknown }[]) values[r.key] = typeof r.value === "string" ? r.value : "";
  return (
    <>
      <PageTitle>Store settings</PageTitle>
      <Notice error={sp.error} ok={sp.ok} />
      <p className="mb-4 text-sm text-brown/70">All values on this page are shown publicly on the storefront. Policy pages must be approved by the business before launch.</p>
      <form action={saveSettings} className="space-y-4 rounded-sm border border-brown/15 bg-white p-5">
        {settingFields.map((f) => (
          <Field key={f.key} label={f.label}>
            {f.type === "textarea" ? (
              <textarea name={f.key} rows={f.max > 2000 ? 10 : 3} maxLength={f.max} defaultValue={values[f.key] ?? ""} className={textareaCls} />
            ) : (
              <input name={f.key} maxLength={f.max} defaultValue={values[f.key] ?? (f.key === "whatsapp_number" ? siteConfig.whatsappNumber : "")} className={inputCls} />
            )}
          </Field>
        ))}
        <Button type="submit" size="lg">Save settings</Button>
      </form>
    </>
  );
}
