import Image from "next/image";
import Link from "next/link";
import { Gem, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import { SectionHeading } from "@/components/common/SectionHeading";
import { ProductGrid } from "@/components/products/ProductGrid";
import { buttonVariants } from "@/components/ui/button";
import { publicUrl } from "@/lib/utils";
import { getActiveBanners, getActiveCategories } from "@/services/catalog";
import { getCollectionProducts, getFilterOptions, getFlagProducts } from "@/services/products";
import { getSettings } from "@/services/settings";

const why = [
  { icon: Gem, title: "Curated quality", text: "Every saree is chosen for weave, finish and value." },
  { icon: MessageCircle, title: "Personal assistance", text: "Chat with us on WhatsApp for details and availability." },
  { icon: Truck, title: "India and worldwide", text: "We ship across India and to international customers." },
  { icon: ShieldCheck, title: "Trusted boutique", text: "Premium and affordable collections under one roof." },
];

export default async function HomePage() {
  const [banners, categories, newArrivals, bestSellers, premium, affordable, featured, options, settings] = await Promise.all([
    getActiveBanners(),
    getActiveCategories(),
    getFlagProducts("is_new_arrival", 8),
    getFlagProducts("is_best_seller", 8),
    getCollectionProducts("premium-collection", 4),
    getCollectionProducts("affordable-collection", 4),
    getFlagProducts("is_featured", 4),
    getFilterOptions(),
    getSettings(),
  ]);
  const hero = banners[0];
  const moreBanners = banners.slice(1, 3);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-burgundy text-ivory">
        {hero ? <Image src={publicUrl("banners", hero.image_path)} alt={hero.title} fill priority sizes="100vw" className="-z-10 object-cover opacity-60" /> : null}
        <div className="mx-auto flex min-h-[420px] max-w-7xl flex-col items-start justify-center gap-4 px-4 py-16 sm:min-h-[520px]">
          <h1 className="max-w-2xl font-serif text-4xl font-semibold leading-tight sm:text-6xl">{hero?.title ?? "Sarees for every celebration"}</h1>
          <p className="max-w-xl text-base text-ivory/90 sm:text-lg">{hero?.description ?? "Premium and affordable Indian sarees, curated by RRK Collections."}</p>
          <Link href={hero?.destination_url ?? "/products"} className={buttonVariants({ variant: "gold", size: "lg" })}>Shop now</Link>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-14">
        {categories.length > 0 ? (
          <section aria-labelledby="cat-h">
            <SectionHeading title="Shop by Category" href="/products" />
            <h2 id="cat-h" className="sr-only">Categories</h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={`/products?category=${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden bg-gold/15">
                    {c.image_path ? <Image src={publicUrl("category-images", c.image_path)} alt="" fill sizes="(min-width:640px) 25vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" /> : null}
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brown/80 to-transparent p-3 font-serif text-lg text-white">{c.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section><SectionHeading title="New Arrivals" href="/products?sort=newest" /><ProductGrid products={newArrivals} emptyMessage="New arrivals will appear here soon." /></section>
        <section><SectionHeading title="Best Sellers" href="/products?sort=popular" /><ProductGrid products={bestSellers} emptyMessage="Best sellers will appear here soon." /></section>

        {moreBanners.length > 0 ? (
          <section className="grid gap-4 sm:grid-cols-2">
            {moreBanners.map((b) => (
              <Link key={b.id} href={b.destination_url ?? "/products"} className="group relative block aspect-[16/9] overflow-hidden bg-burgundy">
                <Image src={publicUrl("banners", b.image_path)} alt={b.title} fill sizes="(min-width:640px) 50vw, 100vw" className="object-cover opacity-80 transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute bottom-4 left-4 font-serif text-2xl text-white">{b.title}</span>
              </Link>
            ))}
          </section>
        ) : null}

        <section><SectionHeading title="Premium Collection" subtitle="Heirloom weaves for special occasions" href="/products?collection=premium-collection" /><ProductGrid products={premium} emptyMessage="The premium collection is being curated." /></section>
        <section><SectionHeading title="Affordable Collection" subtitle="Beautiful sarees at friendly prices" href="/products?collection=affordable-collection" /><ProductGrid products={affordable} emptyMessage="The affordable collection is being curated." /></section>

        {options.occasions.length > 0 ? (
          <section>
            <SectionHeading title="Shop by Occasion" />
            <ul className="flex flex-wrap gap-3">
              {options.occasions.map((o) => (
                <li key={o}><Link href={`/products?occasion=${encodeURIComponent(o)}`} className="inline-block rounded-full border border-burgundy px-5 py-2 text-sm text-burgundy hover:bg-burgundy hover:text-white">{o}</Link></li>
              ))}
            </ul>
          </section>
        ) : null}

        {featured.length > 0 ? <section><SectionHeading title="Featured Sarees" href="/products" /><ProductGrid products={featured} /></section> : null}

        <section aria-labelledby="why-h">
          <h2 id="why-h" className="mb-6 text-center font-serif text-3xl font-semibold text-burgundy">Why Choose RRK Collections?</h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {why.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-sm border border-gold/40 bg-white p-6 text-center">
                <Icon className="mx-auto h-8 w-8 text-gold-dark" aria-hidden />
                <h3 className="mt-3 font-serif text-xl text-burgundy">{title}</h3>
                <p className="mt-1 text-sm text-brown/70">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        {settings.instagram_url ? (
          <section className="text-center">
            <h2 className="font-serif text-3xl font-semibold text-burgundy">Follow us on Instagram</h2>
            <p className="mt-2 text-brown/70">See new arrivals and styling ideas first.</p>
            <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline", className: "mt-4" })}>Visit our Instagram</a>
          </section>
        ) : null}
      </div>
    </>
  );
}
