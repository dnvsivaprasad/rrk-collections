import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/common/JsonLd";
import { ProductGallery } from "@/components/products/ProductGallery";
import { WhatsAppButton } from "@/components/products/WhatsAppButton";
import { WishlistButton } from "@/components/wishlist/WishlistButton";
import { siteConfig } from "@/lib/config";
import { discountPercent, effectivePrice, formatINR, publicUrl, sortedImages } from "@/lib/utils";
import { getProductBySlug } from "@/services/products";
import { getSettings, whatsappNumber } from "@/services/settings";

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return { title: "Saree not found" };
  const img = sortedImages(p.product_images)[0];
  const description = (p.description ?? `${p.name} (${p.sku}) from RRK Collections.`).slice(0, 160);
  return {
    title: p.name,
    description,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title: p.name, description, type: "website", url: `/products/${p.slug}`, images: img ? [{ url: publicUrl("product-images", img.storage_path), alt: img.alt_text || p.name }] : undefined },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const [p, settings] = await Promise.all([getProductBySlug(slug), getSettings()]);
  if (!p) notFound();

  const discount = discountPercent(p);
  const category = p.product_categories.map((c) => c.categories).find((c) => c !== null);
  const url = `${siteConfig.url}/products/${p.slug}`;
  const availability = { in_stock: "In stock", out_of_stock: "Out of stock", made_to_order: "Made to order" }[p.availability];
  const rows: [string, string | null][] = [
    ["Product ID", p.sku], ["Fabric", p.fabric], ["Colour", p.colour], ["Occasion", p.occasion],
    ["Saree length", p.saree_length], ["Blouse piece", p.blouse_details], ["Work and design", p.work_details], ["Availability", availability],
  ];
  const images = sortedImages(p.product_images).map((i) => publicUrl("product-images", i.storage_path));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Product", name: p.name, sku: p.sku, description: p.description ?? undefined, image: images, color: p.colour ?? undefined, material: p.fabric ?? undefined,
        brand: { "@type": "Brand", name: siteConfig.name },
        offers: { "@type": "Offer", url, priceCurrency: "INR", price: effectivePrice(p), availability: p.availability === "out_of_stock" ? "https://schema.org/OutOfStock" : "https://schema.org/InStock" },
      }} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
          { "@type": "ListItem", position: 2, name: "Sarees", item: `${siteConfig.url}/products` },
          { "@type": "ListItem", position: 3, name: p.name, item: url },
        ],
      }} />

      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-brown/60">
        <Link href="/" className="hover:text-burgundy">Home</Link> / <Link href="/products" className="hover:text-burgundy">Sarees</Link>
        {category ? <> / <Link href={`/products?category=${category.slug}`} className="hover:text-burgundy">{category.name}</Link></> : null} / <span aria-current="page">{p.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductGallery images={p.product_images} name={p.name} />
        <div>
          <h1 className="font-serif text-3xl font-semibold text-burgundy sm:text-4xl">{p.name}</h1>
          <p className="mt-1 text-sm text-brown/60">Product ID: {p.sku}</p>
          <p className="mt-4 flex flex-wrap items-baseline gap-3">
            {discount ? (
              <>
                <span className="text-3xl font-semibold text-burgundy">{formatINR(p.offer_price as number)}</span>
                <span className="text-lg text-brown/50 line-through">{formatINR(p.regular_price)}</span>
                <span className="rounded-sm bg-[#1f7a4d] px-2 py-0.5 text-xs font-semibold text-white">{discount}% off</span>
              </>
            ) : <span className="text-3xl font-semibold text-burgundy">{formatINR(p.regular_price)}</span>}
          </p>
          {p.description ? <p className="mt-5 whitespace-pre-line leading-relaxed text-brown/90">{p.description}</p> : null}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <WhatsAppButton product={p} productId={p.id} number={whatsappNumber(settings)} siteUrl={siteConfig.url} className="flex-1" />
            <WishlistButton productId={p.id} productName={p.name} withLabel />
          </div>

          <dl className="mt-8 divide-y divide-brown/10 border-y border-brown/10 text-sm">
            {rows.filter((r): r is [string, string] => !!r[1]).map(([k, v]) => (
              <div key={k} className="grid grid-cols-3 gap-2 py-2.5"><dt className="text-brown/60">{k}</dt><dd className="col-span-2">{v}</dd></div>
            ))}
          </dl>
          {settings.shipping_info ? (
            <div className="mt-6 rounded-sm bg-white p-4 text-sm"><h2 className="mb-1 font-serif text-lg text-burgundy">Shipping</h2><p className="whitespace-pre-line text-brown/80">{settings.shipping_info}</p></div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
