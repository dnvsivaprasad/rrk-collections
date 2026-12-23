import type { ProductSummary } from "@/types";
import { ProductCard } from "./ProductCard";

export function ProductGrid({ products, emptyMessage = "No sarees found." }: { products: ProductSummary[]; emptyMessage?: string }) {
  if (products.length === 0) {
    return <p className="rounded-sm border border-dashed border-gold/60 bg-white/60 px-6 py-12 text-center text-brown/70">{emptyMessage}</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < 4} />
      ))}
    </div>
  );
}
