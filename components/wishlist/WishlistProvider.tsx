"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const KEY = "rrk:wishlist:v1";

function readLocal(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    const v: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}
function writeLocal(ids: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    // storage unavailable (private mode); wishlist works for this session only
  }
}

interface WishlistContextValue {
  ids: string[];
  ready: boolean;
  userId: string | null;
  has: (id: string) => boolean;
  toggle: (id: string) => Promise<void>;
  signOut: () => Promise<void>;
}
const WishlistContext = createContext<WishlistContextValue | null>(null);

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside WishlistProvider");
  return ctx;
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const wishlistId = useRef<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id ?? null);
      setAuthReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, [supabase]);

  const ensureWishlist = useCallback(async (): Promise<string | null> => {
    if (wishlistId.current) return wishlistId.current;
    if (!userId) return null;
    const { data } = await supabase.from("wishlists").select("id").maybeSingle();
    if (data?.id) {
      wishlistId.current = data.id as string;
      return wishlistId.current;
    }
    const { data: created } = await supabase.from("wishlists").insert({ user_id: userId }).select("id").single();
    wishlistId.current = (created?.id as string | undefined) ?? null;
    return wishlistId.current;
  }, [supabase, userId]);

  // Load and merge: guest (local) + account (database), no duplicates.
  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    (async () => {
      const local = readLocal();
      if (!userId) {
        wishlistId.current = null;
        if (!cancelled) {
          setIds(local);
          setReady(true);
        }
        return;
      }
      try {
        const wid = await ensureWishlist();
        if (!wid) throw new Error("wishlist unavailable");
        const { data } = await supabase.from("wishlist_items").select("product_id").eq("wishlist_id", wid);
        const remote = ((data ?? []) as { product_id: string }[]).map((r) => r.product_id);
        const merged = Array.from(new Set([...remote, ...local]));
        const missing = merged.filter((id) => !remote.includes(id));
        if (missing.length) {
          const { error } = await supabase
            .from("wishlist_items")
            .upsert(missing.map((product_id) => ({ wishlist_id: wid, product_id })), { onConflict: "wishlist_id,product_id", ignoreDuplicates: true });
          if (!error) writeLocal([]);
        } else {
          writeLocal([]);
        }
        if (!cancelled) setIds(merged);
      } catch {
        if (!cancelled) setIds(local);
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authReady, userId, ensureWishlist, supabase]);

  const toggle = useCallback(
    async (id: string) => {
      const exists = ids.includes(id);
      const next = exists ? ids.filter((x) => x !== id) : [...ids, id];
      setIds(next);
      if (!userId) {
        writeLocal(next);
        return;
      }
      try {
        const wid = await ensureWishlist();
        if (!wid) throw new Error("wishlist unavailable");
        const res = exists
          ? await supabase.from("wishlist_items").delete().eq("wishlist_id", wid).eq("product_id", id)
          : await supabase.from("wishlist_items").insert({ wishlist_id: wid, product_id: id });
        if (res.error) throw res.error;
      } catch {
        setIds(ids); // roll back on failure
      }
    },
    [ids, userId, ensureWishlist, supabase],
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setIds([]);
    window.location.assign("/");
  }, [supabase]);

  const value = useMemo(() => ({ ids, ready, userId, has: (id: string) => ids.includes(id), toggle, signOut }), [ids, ready, userId, toggle, signOut]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
