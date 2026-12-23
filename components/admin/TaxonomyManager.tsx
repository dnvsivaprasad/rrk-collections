import { Notice, PageTitle, Field, inputCls } from "@/components/admin/ui";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";
import { deleteTaxonomy, saveTaxonomy } from "@/app/admin/taxonomy-actions";
import type { Taxonomy } from "@/types";

function TaxForm({ table, item }: { table: "categories" | "collections"; item?: Taxonomy }) {
  return (
    <form action={saveTaxonomy} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="table" value={table} />
      {item ? <input type="hidden" name="id" value={item.id} /> : null}
      <Field label="Name *"><input name="name" required defaultValue={item?.name} className={inputCls} /></Field>
      <Field label="Slug" hint="Leave empty to generate from the name."><input name="slug" defaultValue={item?.slug} className={inputCls} /></Field>
      <Field label="Description" className="sm:col-span-2"><input name="description" defaultValue={item?.description ?? ""} className={inputCls} /></Field>
      <Field label="Display order" hint="Lower numbers appear first."><input name="sort_order" type="number" min={0} defaultValue={item?.sort_order ?? 0} className={inputCls} /></Field>
      <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" name="is_active" defaultChecked={item?.is_active ?? true} /> Active</label>
      <div className="sm:col-span-2"><ImageUploadField bucket="category-images" name="image_path" initialPath={item?.image_path} label="Image" /></div>
      <div className="sm:col-span-2"><Button type="submit">{item ? "Save" : "Create"}</Button></div>
    </form>
  );
}

export async function TaxonomyManager({ table, title, searchParams }: { table: "categories" | "collections"; title: string; searchParams: { ok?: string; error?: string } }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from(table).select("id,name,slug,description,image_path,sort_order,is_active").order("sort_order");
  const items = (data ?? []) as Taxonomy[];
  return (
    <>
      <PageTitle>{title}</PageTitle>
      <Notice error={searchParams.error} ok={searchParams.ok} />
      <section className="mb-8 rounded-sm border border-brown/15 bg-white p-5">
        <h2 className="mb-3 font-serif text-xl text-burgundy">Add new</h2>
        <TaxForm table={table} />
      </section>
      {items.length === 0 ? <p className="text-sm text-brown/60">Nothing here yet.</p> : (
        <ul className="space-y-3">
          {items.map((it) => (
            <li key={it.id} className="rounded-sm border border-brown/15 bg-white">
              <details>
                <summary className="flex cursor-pointer items-center justify-between gap-3 p-4 text-sm">
                  <span><span className="font-medium">{it.name}</span> <span className="text-brown/50">/{it.slug}</span></span>
                  <span className="text-xs text-brown/60">Order {it.sort_order} · {it.is_active ? "Active" : "Inactive"}</span>
                </summary>
                <div className="space-y-4 border-t border-brown/10 p-4">
                  <TaxForm table={table} item={it} />
                  <form action={deleteTaxonomy}><input type="hidden" name="table" value={table} /><input type="hidden" name="id" value={it.id} /><Button variant="danger" size="sm">Delete</Button></form>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
