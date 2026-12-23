import type { Metadata } from "next";
import { WishlistView } from "@/components/wishlist/WishlistView";
import { getSettings, whatsappNumber } from "@/services/settings";

export const metadata: Metadata = { title: "My Wishlist", robots: { index: false } };

export default async function WishlistPage() {
  const settings = await getSettings();
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="mb-6 font-serif text-3xl font-semibold text-burgundy sm:text-4xl">My Wishlist</h1>
      <WishlistView number={whatsappNumber(settings)} />
    </div>
  );
}
