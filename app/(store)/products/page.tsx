import type { Metadata } from "next";
import Link from "next/link";
import { ProductFiltersForm } from "@/components/products/ProductFilters";
import { ProductGrid } from "@/components/products/ProductGrid";
import { getActiveCategories, getActiveCollections } from "@/services/catalog";
import { getFilterOptions, listProducts, type ProductFilters } from "@/services/products";

export const metadata: Metadata = { title: "All Sarees", description: "Browse all sarees at RRK Collections.", alternates: { canonical: "/products" } };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const num = (v: string | undefined) => {
  if (!v) return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const filters: ProductFilters = {
    q: one(sp.q)?.slice(0, 80),
    category: one(sp.category),
    collection: one(sp.collection),
    colour: one(sp.colour),
    fabric: one(sp.fabric),
    occasion: one(sp.occasion),
    availability: one(sp.availability),
    minPrice: num(one(sp.minPrice)),
    maxPrice: num(one(sp.maxPrice)),
    sort: one(sp.sort),
    page: Math.max(1, Math.floor(num(one(sp.page)) ?? 1)),
  };
  const [{ products, total, page, pageSize }, categories, collections, options] = await Promise.all([listProducts(filters), getActiveCategories(), getActiveCollections(), getFilterOptions()]);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const href = (p: number) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(filters)) if (v !== undefined && v !== "" && k !== "page") params.set(k, String(v));
    params.set("page", String(p));
    return `/products?${params.toString()}`;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="mb-1 font-serif text-3xl font-semibold text-burgundy sm:text-4xl">Sarees</h1>
      <p className="mb-6 text-sm text-brown/70">{total} {total === 1 ? "saree" : "sarees"} found</p>
      <ProductFiltersForm filters={filters} categories={categories} collections={collections} options={options} />
      <ProductGrid products={products} emptyMessage="No sarees match your filters. Try clearing some filters." />
      {pages > 1 ? (
        <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-4 text-sm">
          {page > 1 ? <Link className="rounded-sm border border-burgundy px-4 py-2 text-burgundy hover:bg-burgundy hover:text-white" href={href(page - 1)} rel="prev">Previous</Link> : null}
          <span>Page {page} of {pages}</span>
          {page < pages ? <Link className="rounded-sm border border-burgundy px-4 py-2 text-burgundy hover:bg-burgundy hover:text-white" href={href(page + 1)} rel="next">Next</Link> : null}
        </nav>
      ) : null}
    </div>
  );
}
