"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

const links = [
  ["/admin", "Dashboard"],
  ["/admin/products", "Products"],
  ["/admin/categories", "Categories"],
  ["/admin/collections", "Collections"],
  ["/admin/banners", "Banners"],
  ["/admin/settings", "Store settings"],
] as const;

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto md:flex-col">
      {links.map(([href, label]) => {
        const active = href === "/admin" ? path === href : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cn("whitespace-nowrap rounded-sm px-3 py-2 text-sm", active ? "bg-burgundy text-white" : "text-brown hover:bg-brown/5")}>
            {label}
          </Link>
        );
      })}
      <Link href="/" className="whitespace-nowrap rounded-sm px-3 py-2 text-sm text-brown/70 hover:bg-brown/5 md:mt-4">View store</Link>
      <button
        type="button"
        onClick={async () => {
          await createClient().auth.signOut();
          window.location.assign("/");
        }}
        className="whitespace-nowrap rounded-sm px-3 py-2 text-left text-sm text-brown/70 hover:bg-brown/5"
      >
        Sign out
      </button>
    </nav>
  );
}
