"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageOff, ZoomIn } from "lucide-react";
import { cn, publicUrl, sortedImages } from "@/lib/utils";
import type { ProductImage } from "@/types";

export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const list = sortedImages(images);
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");

  if (list.length === 0) {
    return (
      <div className="flex aspect-[3/4] flex-col items-center justify-center gap-2 bg-gold/10 text-brown/50">
        <ImageOff className="h-10 w-10" aria-hidden />
        <span className="text-sm">Photos coming soon</span>
      </div>
    );
  }
  const current = list[Math.min(active, list.length - 1)];
  return (
    <div className="grid gap-3 lg:grid-cols-[88px_1fr]">
      <div className="order-2 flex gap-2 overflow-x-auto lg:order-1 lg:flex-col lg:overflow-y-auto" role="tablist" aria-label="Product photos">
        {list.map((img, i) => (
          <button
            key={img.storage_path}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-label={`Show photo ${i + 1}`}
            onClick={() => {
              setActive(i);
              setZoom(false);
            }}
            className={cn("relative aspect-[3/4] w-16 shrink-0 overflow-hidden border-2 lg:w-full", i === active ? "border-burgundy" : "border-transparent")}
          >
            <Image src={publicUrl("product-images", img.storage_path)} alt="" fill sizes="88px" className="object-cover" />
          </button>
        ))}
      </div>
      <div
        className={cn("relative order-1 aspect-[3/4] overflow-hidden bg-white lg:order-2", zoom ? "cursor-zoom-out" : "cursor-zoom-in")}
        onClick={() => setZoom((z) => !z)}
        onMouseMove={(e) => {
          if (!zoom) return;
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
        }}
      >
        <Image
          src={publicUrl("product-images", current.storage_path)}
          alt={current.alt_text || name}
          fill
          priority
          sizes="(min-width:1024px) 45vw, 100vw"
          className="object-cover transition-transform duration-200"
          style={{ transform: zoom ? "scale(2)" : "scale(1)", transformOrigin: origin }}
        />
        <span className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-xs text-brown">
          <ZoomIn className="h-4 w-4" aria-hidden /> {zoom ? "Click to reset" : "Click to zoom"}
        </span>
      </div>
    </div>
  );
}
