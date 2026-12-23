import Link from "next/link";
import { siteConfig, staticPages } from "@/lib/config";
import type { StoreSettings } from "@/types";

export function Footer({ settings }: { settings: StoreSettings }) {
  const policies = ["privacy-policy", "shipping-policy", "return-refund-policy", "terms-and-conditions"] as const;
  return (
    <footer className="mt-20 bg-brown text-ivory/90">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-serif text-2xl text-gold">{siteConfig.name}</p>
          <p className="mt-2 text-sm text-ivory/70">{siteConfig.tagline}</p>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-semibold text-gold">Contact</p>
          <ul className="space-y-1 text-ivory/80">
            {settings.contact_phone ? <li>{settings.contact_phone}</li> : null}
            {settings.contact_email ? <li>{settings.contact_email}</li> : null}
            {settings.address ? <li className="whitespace-pre-line">{settings.address}</li> : null}
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-semibold text-gold">Policies</p>
          <ul className="space-y-1">
            {policies.map((slug) => (
              <li key={slug}><Link className="hover:text-gold" href={`/${slug}`}>{staticPages[slug].title}</Link></li>
            ))}
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-semibold text-gold">Follow us</p>
          <ul className="space-y-1">
            {settings.instagram_url ? <li><a className="hover:text-gold" href={settings.instagram_url} target="_blank" rel="noopener noreferrer">Instagram</a></li> : null}
            {settings.facebook_url ? <li><a className="hover:text-gold" href={settings.facebook_url} target="_blank" rel="noopener noreferrer">Facebook</a></li> : null}
          </ul>
        </div>
      </div>
      <div className="border-t border-ivory/10 py-4 text-center text-xs text-ivory/60">© {new Date().getFullYear()} {siteConfig.name}. All rights reserved.</div>
    </footer>
  );
}
