import { TaxonomyManager } from "@/components/admin/TaxonomyManager";

export default async function Page({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  return <TaxonomyManager table="collections" title="Collections" searchParams={await searchParams} />;
}
