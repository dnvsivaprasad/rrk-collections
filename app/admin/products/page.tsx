import Link from "next/link";
import { Notice, PageTitle } from "@/components/admin/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";
import { formatINR } from "@/lib/utils";
import { deleteProduct, setProductStatus } from "./actions";

interface Row { id: string; sku: string; name: string; regular_price: number; offer_price: number | null; stock_quantity: number; availability: string; status: string }

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; ok?: string; error?: string }> }) {
  const { supabase } = await requireAdmin();
  const sp = await searchParams;
  let query = supabase.from("products").select("id,sku,name,regular_price,offer_price,stock_quantity,availability,status").order("created_at", { ascending: false }).limit(200);
  if (sp.status && ["draft", "published", "archived"].includes(sp.status)) query = query.eq("status", sp.status);
  if (sp.q) {
    const safe = sp.q.replace(/[^\p{L}\p{N}\s-]/gu, "").slice(0, 80);
    if (safe) query = query.or(`name.ilike.%${safe}%,sku.ilike.%${safe}%`);
  }
  const { data, error } = await query;
  const rows = (data ?? []) as Row[];
  return (
    <>
      <PageTitle action={<Link href="/admin/products/new" className={buttonVariants({})}>Add product</Link>}>Products</PageTitle>
      <Notice error={sp.error ?? (error ? "Could not load products." : undefined)} ok={sp.ok} />
      <form className="mb-4 flex flex-wrap gap-2" method="get">
        <input name="q" defaultValue={sp.q} placeholder="Search name or ID" aria-label="Search products" className="h-10 rounded-sm border border-brown/25 px-3 text-sm" />
        <select name="status" defaultValue={sp.status ?? ""} aria-label="Filter by status" className="h-10 rounded-sm border border-brown/25 px-2 text-sm">
          <option value="">All statuses</option><option value="published">Published</option><option value="draft">Draft</option><option value="archived">Archived</option>
        </select>
        <Button type="submit" variant="outline" size="md">Filter</Button>
      </form>
      {rows.length === 0 ? <p className="rounded-sm border border-dashed border-gold/60 bg-white p-8 text-center text-brown/70">No products found.</p> : (
        <div className="overflow-x-auto rounded-sm border border-brown/15 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-brown/5 text-xs uppercase tracking-wider text-brown/70"><tr><th className="p-3">ID</th><th className="p-3">Name</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-brown/10">
                  <td className="p-3 font-mono text-xs">{r.sku}</td>
                  <td className="p-3"><Link className="font-medium text-burgundy hover:underline" href={`/admin/products/${r.id}`}>{r.name}</Link></td>
                  <td className="p-3">{r.offer_price !== null ? <>{formatINR(r.offer_price)} <s className="text-brown/50">{formatINR(r.regular_price)}</s></> : formatINR(r.regular_price)}</td>
                  <td className="p-3">{r.stock_quantity} <span className="text-xs text-brown/60">({r.availability.replace(/_/g, " ")})</span></td>
                  <td className="p-3 capitalize">{r.status}</td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-2">
                      <form action={setProductStatus}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value={r.status === "published" ? "draft" : "published"} /><Button size="sm" variant="outline">{r.status === "published" ? "Unpublish" : "Publish"}</Button></form>
                      {r.status !== "archived" ? <form action={setProductStatus}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="archived" /><Button size="sm" variant="ghost">Archive</Button></form> : null}
                      <details className="relative"><summary className="cursor-pointer list-none rounded-sm px-3 py-2 text-xs text-red-700 hover:bg-red-50">Delete…</summary>
                        <form action={deleteProduct} className="absolute right-0 z-10 mt-1 w-56 rounded-sm border border-red-200 bg-white p-3 text-xs shadow"><input type="hidden" name="id" value={r.id} /><p className="mb-2">Permanently delete this product and its images?</p><Button size="sm" variant="danger">Yes, delete</Button></form>
                      </details>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
