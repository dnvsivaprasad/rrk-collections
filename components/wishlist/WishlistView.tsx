"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MessageCircle } from "lucide-react";
import { ProductGrid } from "@/components/products/ProductGrid";
import { buttonVariants } from "@/components/ui/button";
import { trackEnquiry } from "@/lib/analytics/track";
import { siteConfig } from "@/lib/config";
import { createClient } from "@/lib/supabase/client";
import { buildWhatsAppUrl, buildWishlistMessage } from "@/lib/whatsapp";
import { PRODUCT_SELECT } from "@/services/product-select";
import type { ProductSummary } from "@/types";
import { useWishlist } from "./WishlistProvider";

export function WishlistView({ number }: { number: string }) {
  const { ids, ready, userId } = useWishlist();
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [state, setState] = useState<"loading" | "done" | "error">("loading");
  const key = ids.join(",");

  useEffect(() => {
    if (!ready) return;
    if (ids.length === 0) {
      setProducts([]);
      setState("done");
      return;
    }
    let cancelled = false;
    createClient()
      .from("products")
      .select(PRODUCT_SELECT)
      .in("id", ids)
      .eq("status", "published")
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) return setState("error");
        setProducts((data ?? []) as unknown as ProductSummary[]);
        setState("done");
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, key]);

  const visible = useMemo(() => products.filter((p) => ids.includes(p.id)), [products, ids]);
  const href = useMemo(() => buildWhatsAppUrl(number, buildWishlistMessage(visible.slice(0, 25), siteConfig.url)), [number, visible]);

  if (!ready || state === "loading") return <p role="status" className="py-12 text-center text-brown/60">Loading your wishlist…</p>;
  if (state === "error") return <p role="alert" className="py-12 text-center text-red-700">We could not load your wishlist. Please refresh and try again.</p>;

  return (
    <>
      {!userId ? (
        <p className="mb-6 rounded-sm bg-white p-4 text-sm text-brown/80">
          Your wishlist is saved on this device. <Link href="/auth/login?next=/wishlist" className="font-medium text-burgundy underline">Sign in with Google</Link> to keep it across devices.
        </p>
      ) : null}
      <ProductGrid products={visible} emptyMessage="Your wishlist is empty. Tap the heart on any saree to save it here." />
      {visible.length > 0 ? (
        <div className="sticky bottom-4 mt-10 flex justify-center">
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEnquiry({ eventType: "wishlist_whatsapp_click", productCount: Math.min(visible.length, 25) })}
            className={buttonVariants({ variant: "whatsapp", size: "lg", className: "shadow-lg" })}
          >
            <MessageCircle className="h-5 w-5" aria-hidden /> Enquire about {Math.min(visible.length, 25)} {visible.length === 1 ? "saree" : "sarees"} on WhatsApp
          </a>
        </div>
      ) : null}
    </>
  );
}
