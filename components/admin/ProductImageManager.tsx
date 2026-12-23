"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowDown, ArrowUp, Star, Trash2 } from "lucide-react";
import { addProductImage, deleteImage, moveImage, setPrimaryImage } from "@/app/admin/products/actions";
import { createClient } from "@/lib/supabase/client";
import { publicUrl } from "@/lib/utils";

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX = 5 * 1024 * 1024;

interface Img { id: string; storage_path: string; alt_text: string | null; sort_order: number; is_primary: boolean }

export function ProductImageManager({ productId, images }: { productId: string; images: Img[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sorted = [...images].sort((a, b) => a.sort_order - b.sort_order);

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;
    const bad = files.find((f) => !TYPES.includes(f.type) || f.size > MAX);
    if (bad) return setError(`"${bad.name}" must be a JPEG, PNG, WebP or AVIF image up to 5 MB.`);
    setBusy(true);
    setError(null);
    const supabase = createClient();
    for (const file of files) {
      const path = `${productId}/${crypto.randomUUID()}.${file.type.split("/")[1]}`;
      const { error: up } = await supabase.storage.from("product-images").upload(path, file, { contentType: file.type, upsert: false });
      if (up) {
        setError(`Upload failed for "${file.name}".`);
        break;
      }
      const res = await addProductImage(productId, path);
      if (res.error) {
        setError(res.error);
        break;
      }
    }
    setBusy(false);
    router.refresh();
  }

  const btn = "inline-flex h-8 w-8 items-center justify-center rounded-sm border border-brown/20 bg-white hover:bg-brown/5";
  return (
    <section aria-labelledby="img-h" className="rounded-sm border border-brown/15 bg-white p-5">
      <h2 id="img-h" className="mb-1 font-serif text-xl text-burgundy">Product images</h2>
      <p className="mb-4 text-xs text-brown/60">JPEG, PNG, WebP or AVIF, up to 5 MB each. The starred image is the main image shown on cards.</p>
      <input type="file" multiple accept={TYPES.join(",")} onChange={onFiles} disabled={busy} aria-label="Upload product images" className="mb-2 block text-sm" />
      {busy ? <p role="status" className="text-sm text-brown/60">Uploading…</p> : null}
      {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
      {sorted.length === 0 ? <p className="mt-3 text-sm text-brown/60">No images yet.</p> : null}
      <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {sorted.map((img, i) => (
          <li key={img.id} className="space-y-2">
            <div className="relative aspect-[3/4] overflow-hidden bg-gold/10">
              <Image src={publicUrl("product-images", img.storage_path)} alt={img.alt_text ?? "Product image"} fill sizes="200px" className="object-cover" />
              {img.is_primary ? <span className="absolute left-1 top-1 rounded-sm bg-gold px-1.5 py-0.5 text-[10px] font-semibold text-brown">Main</span> : null}
            </div>
            <div className="flex gap-1">
              {(["up", "down"] as const).map((d) => (
                <form key={d} action={moveImage}>
                  <input type="hidden" name="imageId" value={img.id} /><input type="hidden" name="productId" value={productId} /><input type="hidden" name="direction" value={d} />
                  <button className={btn} disabled={(d === "up" && i === 0) || (d === "down" && i === sorted.length - 1)} aria-label={`Move image ${d}`}>{d === "up" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}</button>
                </form>
              ))}
              <form action={setPrimaryImage}>
                <input type="hidden" name="imageId" value={img.id} /><input type="hidden" name="productId" value={productId} />
                <button className={btn} disabled={img.is_primary} aria-label="Set as main image"><Star className="h-4 w-4" /></button>
              </form>
              <form action={deleteImage}>
                <input type="hidden" name="imageId" value={img.id} /><input type="hidden" name="productId" value={productId} />
                <button className={`${btn} text-red-700`} aria-label="Delete image"><Trash2 className="h-4 w-4" /></button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
