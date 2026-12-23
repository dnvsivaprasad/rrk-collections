import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-serif text-3xl text-burgundy">Page not found</h1>
      <p className="mt-3 text-brown/70">The page you are looking for does not exist or is no longer available.</p>
      <Link href="/products" className={buttonVariants({ className: "mt-6" })}>Browse sarees</Link>
    </div>
  );
}
