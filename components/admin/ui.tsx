import { cn } from "@/lib/utils";

export const inputCls =
  "h-10 w-full rounded-sm border border-brown/25 bg-white px-3 text-sm text-brown focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold";
export const textareaCls = cn(inputCls, "h-auto min-h-24 py-2");

export function Field({ label, error, hint, children, className }: { label: string; error?: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("block text-sm", className)}>
      <span className="mb-1 block font-medium text-brown">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-brown/60">{hint}</span> : null}
      {error ? <span role="alert" className="mt-1 block text-xs text-red-700">{error}</span> : null}
    </label>
  );
}

export function Notice({ error, ok }: { error?: string; ok?: string }) {
  if (error) return <p role="alert" className="mb-4 rounded-sm border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>;
  if (ok) return <p role="status" className="mb-4 rounded-sm border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-800">{ok}</p>;
  return null;
}

export function PageTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="font-serif text-3xl font-semibold text-burgundy">{children}</h1>
      {action}
    </div>
  );
}
