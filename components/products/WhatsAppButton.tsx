"use client";

import { MessageCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { trackEnquiry } from "@/lib/analytics/track";
import { cn } from "@/lib/utils";
import { buildProductMessage, buildWhatsAppUrl, type EnquiryProduct } from "@/lib/whatsapp";

export function WhatsAppButton({ product, productId, number, siteUrl, className }: { product: EnquiryProduct; productId: string; number: string; siteUrl: string; className?: string }) {
  const href = buildWhatsAppUrl(number, buildProductMessage(product, siteUrl));
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackEnquiry({ eventType: "product_whatsapp_click", productId })}
      className={cn(buttonVariants({ variant: "whatsapp", size: "lg" }), className)}
    >
      <MessageCircle className="h-5 w-5" aria-hidden />
      Enquire on WhatsApp
    </a>
  );
}
