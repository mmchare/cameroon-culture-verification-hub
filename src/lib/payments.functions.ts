import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { paymentConfig } from "@/lib/collector";

/** Simulation seulement : le pays corrigé ne permet plus la bascule automatique vers Stripe. */
export const startCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => z.object({ id: z.uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: r, error } = await context.supabase.from("collector_requests").select("id,kind,category,title,email,payment_status").eq("id", data.id).eq("user_id", context.userId).maybeSingle();
    if (error || !r) throw new Error("Demande introuvable.");
    if (r.payment_status !== "unpaid") throw new Error("Cette demande est déjà réglée.");
    return { mode: paymentConfig.mode };
  });