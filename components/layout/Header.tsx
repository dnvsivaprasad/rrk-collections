import Link from "next/link";
import { Menu, Search } from "lucide-react";
import { siteConfig } from "@/lib/config";
import { AccountControls } from "@/components/wishlist/AccountControls";
import type { Taxonomy } from "@/types";

export function Header({ categories }: { categories: Taxonomy[] }) {
  return (
    <header className="sticky top-0 z-40 border-b border-gold/30 bg-ivory/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
        <details className="relative lg:hidden">
          <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full text-burgundy hover:bg-burgundy/5" aria-label="Open menu">
            <Menu className="h-6 w-6" aria-hidden />
          </summary>
          <nav aria-label="Mobile" className="absolute left-0 top-12 w-64 rounded-sm border border-gold/30 bg-white p-3 shadow-lg">
            <ul className="space-y-1 text-sm">
              <li><Link className="block rounded px-2 py-2 hover:bg-ivory" href="/products">All Sarees</Link></li>
              {categories.map((c) => (
                <li key={c.id}><Link className="block rounded px-2 py-2 hover:bg-ivory" href={`/products?category=${c.slug}`}>{c.name}</Link></li>
              ))}
              <li><Link className="block rounded px-2 py-2 hover:bg-ivory" href="/about">About</Link></li>
              <li><Link className="block rounded px-2 py-2 hover:bg-ivory" href="/contact">Contact</Link></li>
            </ul>
          </nav>
        </details>

        <Link href="/" className="font-serif text-xl font-bold tracking-wide text-burgundy sm:text-2xl">
          {siteConfig.name}
        </Link>

        <nav aria-label="Primary" className="ml-6 hidden items-center gap-5 text-sm lg:flex">
          <Link href="/products" className="hover:text-burgundy">All Sarees</Link>
          {categories.slice(0, 5).map((c) => (
            <Link key={c.id} href={`/products?category=${c.slug}`} className="hover:text-burgundy">{c.name.replace(/ Sarees$/, "")}</Link>
          ))}
          <Link href="/about" className="hover:text-burgundy">About</Link>
          <Link href="/contact" className="hover:text-burgundy">Contact</Link>
        </nav>

        <form action="/products" method="get" role="search" className="ml-auto hidden max-w-xs flex-1 sm:flex">
          <label htmlFor="header-search" className="sr-only">Search sarees</label>
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brown/50" aria-hidden />
            <input id="header-search" type="search" name="q" placeholder="Search sarees or ID" className="h-10 w-full rounded-full border border-brown/20 bg-white pl-9 pr-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold" />
          </div>
        </form>

        <div className="ml-auto sm:ml-0">
          <AccountControls />
        </div>
      </div>

      <form action="/products" method="get" role="search" className="border-t border-gold/20 px-4 py-2 sm:hidden">
        <label htmlFor="mobile-search" className="sr-only">Search sarees</label>
        <input id="mobile-search" type="search" name="q" placeholder="Search sarees or product ID" className="h-10 w-full rounded-full border border-brown/20 bg-white px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold" />
      </form>
    </header>
  );
}
