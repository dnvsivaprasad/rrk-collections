"use client";

import { Button } from "@/components/ui/button";

export default function StoreError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-serif text-3xl text-burgundy">Something went wrong</h1>
      <p className="mt-3 text-brown/70">We could not load this page. Please check your connection and try again.</p>
      <Button className="mt-6" onClick={reset}>Try again</Button>
    </div>
  );
}
