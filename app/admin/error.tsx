"use client";

import { Button } from "@/components/ui/button";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="rounded-sm border border-red-300 bg-red-50 p-6">
      <h1 className="font-serif text-2xl text-red-800">Something went wrong</h1>
      <p className="mt-2 text-sm text-red-800">The admin page could not be loaded. Please try again.</p>
      <Button className="mt-4" onClick={reset}>Retry</Button>
    </div>
  );
}
