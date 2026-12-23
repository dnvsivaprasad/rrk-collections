import Link from "next/link";
import { discountPercent, formatINR } from "@/lib/utils";
import type { ProductSummary } from "@/types";
import { WishlistButton } from "@/components/wishlist/WishlistButton";
import { ProductImage } from "./ProductImage";

export function ProductCard({ product, priority = false }: { product: ProductSummary; priority?: boolean }) {
  const discount = discountPercent(product);
  const soldOut = product.availability === "out_of_stock";
  return (
    <article className="group relative">
      <Link href={`/products/${product.slug}`} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">
        <div className="relative aspect-[3/4] overflow-hidden bg-white">
          <ProductImage images={product.product_images} name={product.name} sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw" priority={priority} />
          <div className="absolute left-2 top-2 flex flex-col gap-1">
            {product.is_new_arrival ? <span className="bg-burgundy px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">New</span> : null}
            {product.is_best_seller ? <span className="bg-gold px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brown">Best Seller</span> : null}
            {soldOut ? <span className="bg-brown px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">Sold out</span> : null}
          </div>
        </div>
        <div className="mt-3 space-y-1">
          <h3 className="line-clamp-2 font-serif text-base leading-snug text-brown sm:text-lg">{product.name}</h3>
          <p className="text-xs text-brown/60">{product.sku}</p>
          <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
            {discount ? (
              <>
                <span className="font-semibold text-burgundy">{formatINR(product.offer_price as number)}</span>
                <span className="text-brown/50 line-through">{formatINR(product.regular_price)}</span>
                <span className="text-xs font-semibold text-[#1f7a4d]">{discount}% off</span>
              </>
            ) : (
              <span className="font-semibold text-burgundy">{formatINR(product.regular_price)}</span>
            )}
          </p>
        </div>
      </Link>
      <WishlistButton productId={product.id} productName={product.name} className="absolute right-2 top-2" />
    </article>
  );
}
