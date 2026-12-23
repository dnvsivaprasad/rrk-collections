"use client";

import Image from "next/image";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { publicUrl } from "@/lib/utils";

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX = 5 * 1024 * 1024;

/** Uploads one image directly to Supabase Storage (admin-only by RLS) and stores its path in a hidden input. */
export function ImageUploadField({ bucket, name, initialPath, label }: { bucket: "banners" | "category-images"; name: string; initialPath?: string | null; label: string }) {
  const [path, setPath] = useState(initialPath ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!TYPES.includes(file.type)) return setError("Use a JPEG, PNG, WebP or AVIF image.");
    if (file.size > MAX) return setError("Image must be 5 MB or smaller.");
    setBusy(true);
    setError(null);
    const ext = file.type.split("/")[1];
    const newPath = `${crypto.randomUUID()}.${ext}`;
    const { error: err } = await createClient().storage.from(bucket).upload(newPath, file, { contentType: file.type, upsert: false });
    setBusy(false);
    if (err) return setError("Upload failed. Please try again.");
    setPath(newPath);
  }

  return (
    <div className="text-sm">
      <span className="mb-1 block font-medium">{label}</span>
      <input type="hidden" name={name} value={path} />
      {path ? (
        <div className="relative mb-2 h-28 w-40 overflow-hidden bg-gold/10">
          <Image src={publicUrl(bucket, path)} alt="Uploaded preview" fill sizes="160px" className="object-cover" />
        </div>
      ) : null}
      <input type="file" accept={TYPES.join(",")} onChange={onChange} disabled={busy} aria-label={label} className="block text-xs" />
      {busy ? <span role="status" className="text-xs text-brown/60">Uploading…</span> : null}
      {error ? <span role="alert" className="block text-xs text-red-700">{error}</span> : null}
    </div>
  );
}
