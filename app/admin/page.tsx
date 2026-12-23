import Link from "next/link";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";

function Stat({ label, value, note }: { label: string; value: number | string; note?: string }) {
  return (
    <div className="rounded-sm border border-brown/15 bg-white p-5">
      <p className="text-xs uppercase tracking-wider text-brown/60">{label}</p>
      <p className="mt-1 font-serif text-3xl text-burgundy">{value}</p>
      {note ? <p className="mt-1 text-xs text-brown/60">{note}</p> : null}
    </div>
  );
}

export default async function Dashboard() {
  const { supabase } = await requireAdmin();
  const count = (q: PromiseLike<{ count: number | null }>) => Promise.resolve(q).then((r) => r.count ?? 0);
  const head = () => supabase.from("products").select("id", { count: "exact", head: true });

  const [total, published, draft, out, wishlistAdds, enquiries, top, recent] = await Promise.all([
    count(head().neq("status", "archived")),
    count(head().eq("status", "published")),
    count(head().eq("status", "draft")),
    count(head().neq("status", "archived").eq("availability", "out_of_stock")),
    count(supabase.from("wishlist_items").select("product_id", { count: "exact", head: true })),
    count(supabase.from("enquiry_events").select("id", { count: "exact", head: true })),
    supabase.from("products").select("id,name,sku,wishlist_count").gt("wishlist_count", 0).order("wishlist_count", { ascending: false }).limit(5),
    supabase.from("products").select("id,name,sku,status,created_at").order("created_at", { ascending: false }).limit(5),
  ]);
  const topRows = (top.data ?? []) as { id: string; name: string; sku: string; wishlist_count: number }[];
  const recentRows = (recent.data ?? []) as { id: string; name: string; sku: string; status: string }[];

  return (
    <>
      <PageTitle>Dashboard</PageTitle>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat label="Total products" value={total} note="Excludes archived" />
        <Stat label="Published" value={published} />
        <Stat label="Draft" value={draft} />
        <Stat label="Out of stock" value={out} />
        <Stat label="Wishlist additions" value={wishlistAdds} note="Analytics event: items currently saved, not sales" />
        <Stat label="WhatsApp enquiry clicks" value={enquiries} note="Button clicks only. A click is not a completed sale." />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-sm border border-brown/15 bg-white p-5">
          <h2 className="mb-3 font-serif text-xl text-burgundy">Most wishlisted</h2>
          {topRows.length === 0 ? <p className="text-sm text-brown/60">No wishlist activity yet.</p> : (
            <ol className="space-y-2 text-sm">{topRows.map((r) => <li key={r.id} className="flex justify-between"><Link href={`/admin/products/${r.id}`} className="hover:underline">{r.name} <span className="text-xs text-brown/50">{r.sku}</span></Link><span>{r.wishlist_count}</span></li>)}</ol>
          )}
        </section>
        <section className="rounded-sm border border-brown/15 bg-white p-5">
          <h2 className="mb-3 font-serif text-xl text-burgundy">Recently added</h2>
          {recentRows.length === 0 ? <p className="text-sm text-brown/60">No products yet. <Link href="/admin/products/new" className="text-burgundy underline">Add your first saree</Link>.</p> : (
            <ul className="space-y-2 text-sm">{recentRows.map((r) => <li key={r.id} className="flex justify-between"><Link href={`/admin/products/${r.id}`} className="hover:underline">{r.name} <span className="text-xs text-brown/50">{r.sku}</span></Link><span className="capitalize text-brown/60">{r.status}</span></li>)}</ul>
          )}
        </section>
      </div>
    </>
  );
}
