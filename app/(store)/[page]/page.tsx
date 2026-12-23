import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteConfig, staticPages, type StaticPageSlug } from "@/lib/config";
import { getSettings } from "@/services/settings";

export const revalidate = 300;
export const dynamicParams = false;
type Props = { params: Promise<{ page: string }> };

export function generateStaticParams() {
  return Object.keys(staticPages).map((page) => ({ page }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params;
  const def = staticPages[page as StaticPageSlug];
  return def ? { title: def.title, alternates: { canonical: `/${page}` } } : {};
}

export default async function StaticPage({ params }: Props) {
  const { page } = await params;
  const def = staticPages[page as StaticPageSlug];
  if (!def) notFound();
  const settings = await getSettings();
  const content = settings[def.settingKey];
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-6 font-serif text-3xl font-semibold text-burgundy sm:text-4xl">{def.title}</h1>
      {content ? (
        <div className="whitespace-pre-line leading-relaxed text-brown/90">{content}</div>
      ) : (
        <p className="rounded-sm border border-dashed border-gold/60 bg-white p-6 text-brown/70">This page is being prepared by {siteConfig.name}. Please check back soon.</p>
      )}
      {page === "contact" ? (
        <dl className="mt-8 space-y-2 text-sm">
          {settings.contact_phone ? <div><dt className="inline font-medium">Phone: </dt><dd className="inline">{settings.contact_phone}</dd></div> : null}
          {settings.contact_email ? <div><dt className="inline font-medium">Email: </dt><dd className="inline">{settings.contact_email}</dd></div> : null}
          {settings.address ? <div><dt className="inline font-medium">Address: </dt><dd className="inline whitespace-pre-line">{settings.address}</dd></div> : null}
        </dl>
      ) : null}
    </div>
  );
}
