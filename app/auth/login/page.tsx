import type { Metadata } from "next";
import Link from "next/link";
import { GoogleSignInButton } from "@/components/common/GoogleSignInButton";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

function safeNext(v: string | undefined): string {
  return v && v.startsWith("/") && !v.startsWith("//") ? v : "/";
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
      <Link href="/" className="mb-8 text-center font-serif text-3xl font-bold text-burgundy">RRK Collections</Link>
      <div className="rounded-sm border border-gold/40 bg-white p-8">
        <h1 className="mb-2 font-serif text-2xl text-burgundy">Sign in</h1>
        <p className="mb-6 text-sm text-brown/70">Sign in to keep your wishlist across devices. Browsing never requires an account.</p>
        {sp.error ? <p role="alert" className="mb-4 text-sm text-red-700">Sign-in failed. Please try again.</p> : null}
        <GoogleSignInButton next={safeNext(sp.next)} />
      </div>
    </main>
  );
}
