"use client";

import Link from "next/link";
import { Heart, LogIn, LogOut } from "lucide-react";
import { useWishlist } from "./WishlistProvider";

export function AccountControls() {
  const { ids, userId, signOut } = useWishlist();
  return (
    <div className="flex items-center gap-1 sm:gap-3">
      <Link href="/wishlist" className="relative inline-flex items-center gap-1 rounded-full p-2 text-burgundy hover:bg-burgundy/5" aria-label={`Wishlist, ${ids.length} saved`}>
        <Heart className="h-5 w-5" aria-hidden />
        {ids.length > 0 ? <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-burgundy px-1 text-[10px] font-semibold text-white">{ids.length}</span> : null}
      </Link>
      {userId ? (
        <button type="button" onClick={() => void signOut()} className="inline-flex items-center gap-1 rounded-full p-2 text-sm text-brown hover:bg-brown/5" aria-label="Sign out">
          <LogOut className="h-5 w-5" aria-hidden />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      ) : (
        <Link href="/auth/login" className="inline-flex items-center gap-1 rounded-full p-2 text-sm text-brown hover:bg-brown/5" aria-label="Sign in">
          <LogIn className="h-5 w-5" aria-hidden />
          <span className="hidden sm:inline">Sign in</span>
        </Link>
      )}
    </div>
  );
}
