import Image from "next/image";
import { ImageOff } from "lucide-react";
import { publicUrl, sortedImages } from "@/lib/utils";
import type { ProductImage as Img } from "@/types";

export function ProductImage({ images, name, sizes, priority = false }: { images: Img[]; name: string; sizes: string; priority?: boolean }) {
  const first = sortedImages(images)[0];
  if (!first) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gold/10 text-brown/50">
        <ImageOff className="h-8 w-8" aria-hidden />
        <span className="text-xs">Photo coming soon</span>
      </div>
    );
  }
  return (
    <Image
      src={publicUrl("product-images", first.storage_path)}
      alt={first.alt_text || name}
      fill
      sizes={sizes}
      priority={priority}
      className="object-cover transition-transform duration-500 group-hover:scale-105"
    />
  );
}
