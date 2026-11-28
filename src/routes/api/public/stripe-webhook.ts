import { createFileRoute } from "@tanstack/react-router";

async function validSignature(payload: string, header: string, secret: string) {
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]));
  const t = parts["t"]; const v1 = header.split(",").filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
  if (!t || !v1.length || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${payload}`)));
  const hex = Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("");
  return v1.some((s) => s.length === hex.length && [...s].reduce((d, c, i) => d | (c.charCodeAt(0) ^ hex.charCodeAt(i)), 0) === 0);
}

export const Route = createFileRoute("/api/public/stripe-webhook")({
  server: { handlers: { POST: async ({ request }) => {
    const secret = process.env["STRIPE_WEBHOOK_SECRET"];
    const header = request.headers.get("stripe-signature");
    const payload = await request.text();
    if (!secret || !header || !(await validSignature(payload, header, secret))) return new Response("Invalid signature", { status: 400 });
    const event = JSON.parse(payload) as { type: string; data: { object: { id: string; payment_status?: string; amount_total?: number; metadata?: Record<string, string> } } };
    const s = event.data.object;
    const id = s.metadata?.["request_id"];
    if ((event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") && s.payment_status === "paid" && id) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { error } = await supabaseAdmin.rpc("mark_request_paid", { _id: id, _ref: s.id, _amount: Math.round((s.amount_total ?? 0) / 100) });
      if (error) { console.error("mark paid", error.message); return new Response("Error", { status: 500 }); }
    }
    return new Response("ok");
  } } },
});