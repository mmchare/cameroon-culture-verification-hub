import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { estimatePrice, serviceLabels, type ServiceKind } from "@/lib/collector";

/** Crée une session Stripe Checkout si STRIPE_SECRET_KEY est configurée ; sinon renvoie le mode test simulé. */
export const startCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => z.object({ id: z.uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: r, error } = await context.supabase.from("collector_requests").select("id,kind,category,title,email,payment_status").eq("id", data.id).eq("user_id", context.userId).maybeSingle();
    if (error || !r) throw new Error("Demande introuvable.");
    if (r.payment_status !== "unpaid") throw new Error("Cette demande est déjà réglée.");
    const key = process.env["STRIPE_SECRET_KEY"];
    if (!key) return { mode: "test" as const, url: "" };
    const amount = estimatePrice(r.kind as ServiceKind, (r.category || "") as never);
    const origin = new URL(getRequest().url).origin;
    const body = new URLSearchParams({
      mode: "payment",
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": "usd",
      "line_items[0][price_data][unit_amount]": String(amount * 100),
      "line_items[0][price_data][product_data][name]": `${serviceLabels[r.kind as ServiceKind]}${r.title ? " · " + r.title : ""}`.slice(0, 250),
      customer_email: r.email,
      client_reference_id: r.id,
      "metadata[request_id]": r.id,
      success_url: `${origin}/paiement/${r.id}?retour=ok`,
      cancel_url: `${origin}/paiement/${r.id}`,
    });
    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" }, body });
    const session = (await res.json()) as { url?: string; error?: { message?: string } };
    if (!res.ok || !session.url) { console.error("Stripe checkout", session.error?.message); throw new Error("Le paiement n’a pas pu démarrer. Réessayez."); }
    return { mode: "stripe" as const, url: session.url };
  });