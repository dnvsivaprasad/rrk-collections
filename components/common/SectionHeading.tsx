import Link from "next/link";

export function SectionHeading({ title, subtitle, href, hrefLabel = "View all" }: { title: string; subtitle?: string; href?: string; hrefLabel?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-burgundy sm:text-3xl">{title}</h2>
        {subtitle ? <p className="mt-1 text-sm text-brown/70">{subtitle}</p> : null}
      </div>
      {href ? (
        <Link href={href} className="shrink-0 text-sm font-medium text-burgundy underline-offset-4 hover:underline">
          {hrefLabel}
        </Link>
      ) : null}
    </div>
  );
}
