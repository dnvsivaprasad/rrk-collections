import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ProductFilters as Filters } from "@/services/products";
import type { Taxonomy } from "@/types";

const selectCls = "h-10 w-full rounded-sm border border-brown/20 bg-white px-2 text-sm text-brown focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-xs font-medium uppercase tracking-wider text-brown/70">
      <span className="mb-1 block">{label}</span>
      {children}
    </label>
  );
}

function Options({ values, all }: { values: string[]; all: string }) {
  return (
    <>
      <option value="">{all}</option>
      {values.map((v) => (
        <option key={v} value={v}>
          {v}
        </option>
      ))}
    </>
  );
}

export function ProductFiltersForm({ filters, categories, collections, options }: { filters: Filters; categories: Taxonomy[]; collections: Taxonomy[]; options: { colours: string[]; fabrics: string[]; occasions: string[] } }) {
  return (
    <details className="group mb-6 rounded-sm border border-brown/15 bg-white p-4 lg:open:block" open>
      <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-burgundy lg:cursor-default">
        <SlidersHorizontal className="h-4 w-4" aria-hidden /> Search and filters
      </summary>
      <form method="get" action="/products" className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
        <div className="col-span-2 md:col-span-2">
          <Field label="Search name or product ID">
            <input type="search" name="q" defaultValue={filters.q} placeholder="e.g. Kanchipuram or RRK0001" className={selectCls} />
          </Field>
        </div>
        <Field label="Category">
          <select name="category" className={selectCls} defaultValue={filters.category ?? ""}>
            <option value="">All</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Collection">
          <select name="collection" className={selectCls} defaultValue={filters.collection ?? ""}>
            <option value="">All</option>
            {collections.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Colour">
          <select name="colour" className={selectCls} defaultValue={filters.colour ?? ""}>
            <Options values={options.colours} all="Any" />
          </select>
        </Field>
        <Field label="Fabric">
          <select name="fabric" className={selectCls} defaultValue={filters.fabric ?? ""}>
            <Options values={options.fabrics} all="Any" />
          </select>
        </Field>
        <Field label="Occasion">
          <select name="occasion" className={selectCls} defaultValue={filters.occasion ?? ""}>
            <Options values={options.occasions} all="Any" />
          </select>
        </Field>
        <Field label="Availability">
          <select name="availability" className={selectCls} defaultValue={filters.availability ?? ""}>
            <option value="">Any</option>
            <option value="in_stock">In stock</option>
            <option value="made_to_order">Made to order</option>
            <option value="out_of_stock">Out of stock</option>
          </select>
        </Field>
        <Field label="Min price (₹)">
          <input type="number" min={0} name="minPrice" defaultValue={filters.minPrice} className={selectCls} />
        </Field>
        <Field label="Max price (₹)">
          <input type="number" min={0} name="maxPrice" defaultValue={filters.maxPrice} className={selectCls} />
        </Field>
        <Field label="Sort by">
          <select name="sort" className={selectCls} defaultValue={filters.sort ?? "newest"}>
            <option value="newest">Newest</option>
            <option value="popular">Popularity</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </Field>
        <div className="col-span-2 flex items-end gap-2 md:col-span-2">
          <Button type="submit" size="md">
            Apply
          </Button>
          <Link href="/products" className="px-3 py-2 text-sm text-burgundy underline-offset-4 hover:underline">
            Clear
          </Link>
        </div>
      </form>
    </details>
  );
}
