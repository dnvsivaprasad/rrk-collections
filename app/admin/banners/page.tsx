import { Field, inputCls, Notice, PageTitle, textareaCls } from "@/components/admin/ui";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";
import type { Banner } from "@/types";
import { deleteBanner, saveBanner } from "./actions";

function BannerForm({ b }: { b?: Banner }) {
  return (
    <form action={saveBanner} className="grid gap-3 sm:grid-cols-2">
      {b ? <input type="hidden" name="id" value={b.id} /> : null}
      <Field label="Title *"><input name="title" required defaultValue={b?.title} className={inputCls} /></Field>
      <Field label="Destination URL" hint="A path like /products or an https:// link."><input name="destination_url" defaultValue={b?.destination_url ?? ""} className={inputCls} /></Field>
      <Field label="Description" className="sm:col-span-2"><textarea name="description" rows={2} defaultValue={b?.description ?? ""} className={textareaCls} /></Field>
      <Field label="Display order" hint="Lower numbers appear first; the first banner is the homepage hero."><input name="sort_order" type="number" min={0} defaultValue={b?.sort_order ?? 0} className={inputCls} /></Field>
      <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" name="is_active" defaultChecked={b?.is_active ?? true} /> Active</label>
      <div className="sm:col-span-2"><ImageUploadField bucket="banners" name="image_path" initialPath={b?.image_path} label="Banner image *" /></div>
      <div className="sm:col-span-2"><Button type="submit">{b ? "Save" : "Create banner"}</Button></div>
    </form>
  );
}

export default async function AdminBanners({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("banners").select("id,title,description,image_path,destination_url,sort_order,is_active").order("sort_order");
  const banners = (data ?? []) as Banner[];
  return (
    <>
      <PageTitle>Homepage banners</PageTitle>
      <Notice error={sp.error} ok={sp.ok} />
      <section className="mb-8 rounded-sm border border-brown/15 bg-white p-5"><h2 className="mb-3 font-serif text-xl text-burgundy">Add banner</h2><BannerForm /></section>
      {banners.length === 0 ? <p className="text-sm text-brown/60">No banners yet.</p> : (
        <ul className="space-y-3">
          {banners.map((b) => (
            <li key={b.id} className="rounded-sm border border-brown/15 bg-white">
              <details>
                <summary className="flex cursor-pointer items-center justify-between p-4 text-sm"><span className="font-medium">{b.title}</span><span className="text-xs text-brown/60">Order {b.sort_order} · {b.is_active ? "Active" : "Inactive"}</span></summary>
                <div className="space-y-4 border-t border-brown/10 p-4"><BannerForm b={b} /><form action={deleteBanner}><input type="hidden" name="id" value={b.id} /><Button variant="danger" size="sm">Delete</Button></form></div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
