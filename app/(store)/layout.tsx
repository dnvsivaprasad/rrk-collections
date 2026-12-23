import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { WishlistProvider } from "@/components/wishlist/WishlistProvider";
import { siteConfig } from "@/lib/config";
import { getActiveCategories } from "@/services/catalog";
import { getSettings } from "@/services/settings";

export const revalidate = 300;

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [categories, settings] = await Promise.all([getActiveCategories(), getSettings()]);
  return (
    <WishlistProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-white focus:p-2">Skip to content</a>
      <AnnouncementBar text={settings.announcement || siteConfig.announcement} />
      <Header categories={categories} />
      <main id="main">{children}</main>
      <Footer settings={settings} />
    </WishlistProvider>
  );
}
