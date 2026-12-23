"use client";

const SESSION_KEY = "rrk:session";

function sessionId(): string {
  try {
    let id = localStorage.getItem(SESSION_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return "anon";
  }
}

/** Records a WhatsApp button click. This is an analytics event, never a sale. Fire-and-forget. */
export function trackEnquiry(input: { eventType: "product_whatsapp_click" | "wishlist_whatsapp_click"; productId?: string; productCount?: number }) {
  try {
    void fetch("/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productCount: 1, ...input, sessionId: sessionId() }),
      keepalive: true,
    });
  } catch {
    // never block the user
  }
}
