"use client";

import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWishlist } from "./WishlistProvider";

export function WishlistButton({ productId, productName, className, withLabel = false }: { productId: string; productName: string; className?: string; withLabel?: boolean }) {
  const { has, toggle } = useWishlist();
  const saved = has(productId);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${productName} from wishlist` : `Add ${productName} to wishlist`}
      onClick={() => void toggle(productId)}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full bg-white/90 p-2 text-burgundy shadow-sm transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
        withLabel && "rounded-sm border border-burgundy bg-transparent px-5 py-3 text-sm font-medium shadow-none hover:bg-burgundy hover:text-white",
        className,
      )}
    >
      <Heart className={cn("h-5 w-5", saved && "fill-burgundy")} aria-hidden />
      {withLabel ? <span>{saved ? "Saved to wishlist" : "Add to wishlist"}</span> : null}
    </button>
  );
}
