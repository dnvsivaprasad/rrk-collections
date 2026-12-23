import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/rate-limit";
import { enquirySchema } from "@/schemas/product";

// Logs a WhatsApp button click (analytics only; NOT a sale). Rate limited per IP.
export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`enquiry:${ip}`, 30, 60_000)) return new Response(null, { status: 429 });

  const parsed = enquirySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });

  let userId: string | null = null;
  try {
    const supabase = await createClient();
    userId = (await supabase.auth.getUser()).data.user?.id ?? null;
  } catch {
    userId = null;
  }

  const { error } = await createAdminClient().from("enquiry_events").insert({
    event_type: parsed.data.eventType,
    product_id: parsed.data.productId ?? null,
    product_count: parsed.data.productCount,
    session_id: parsed.data.sessionId ?? null,
    user_id: userId,
  });
  return new Response(null, { status: error ? 500 : 204 });
}
