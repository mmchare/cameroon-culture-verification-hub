import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { CreditCard, Lock, Check, Smartphone } from "lucide-react";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { estimatePrice, formatUsd, serviceLabels, testCardError, testMobileMoneyError, type ServiceKind } from "@/lib/collector";
import { startCheckout } from "@/lib/payments.functions";

export const Route = createFileRoute("/paiement/$id")({
  ssr: false,
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { retour?: "ok" } => (s["retour"] === "ok" ? { retour: "ok" } : {}),
  head: () => ({ meta: [
    { title: "Paiement de votre demande — ICOM UNESCO Cameroun" },
    { name: "description", content: "Simulez le règlement de vos frais par Mobile Money ou carte fictive." },
    { name: "robots", content: "noindex" },
    { property: "og:title", content: "Paiement — ICOM UNESCO Cameroun" },
    { property: "og:description", content: "Paiement de test par Mobile Money ou carte fictive." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Paiement,
});

function Paiement() {
  const { id } = Route.useParams();
  const { retour } = Route.useSearch();
  const checkout = useServerFn(startCheckout);
  const q = useQuery({ queryKey: ["payment", id], queryFn: async () => {
    const { data, error } = await supabase.from("collector_requests").select("id,kind,category,title,payment_status,payment_ref,amount_usd").eq("id", id).maybeSingle();
    if (error) throw error; return data;
  }, refetchInterval: (query) => (retour && query.state.data?.payment_status === "unpaid" ? 3000 : false) });
  const [mode, setMode] = useState<"choose" | "test">("choose");
  const [method, setMethod] = useState<"mtn" | "orange" | "card">("mtn");
  const [phone, setPhone] = useState("");
  const [card, setCard] = useState({ name: "", number: "", exp: "", cvc: "" });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const r = q.data;
  const amount = r ? r.kind === "other" ? r.amount_usd ?? 0 : estimatePrice(r.kind as Exclude<ServiceKind, "other">, (r.category || "") as never) : 0;
  const pay = async () => {
    setErr(""); setBusy(true);
    try { await checkout({ data: { id } }); setMode("test"); }
    catch (e) { setErr(e instanceof Error ? e.message : "Le paiement n’a pas pu démarrer."); }
    setBusy(false);
  };
  const payTest = async (e: React.FormEvent) => {
    e.preventDefault(); const problem = method === "card" ? testCardError(card) : testMobileMoneyError(phone); if (problem) return setErr(problem);
    setErr(""); setBusy(true);
    const { error } = await supabase.rpc("simulate_test_payment", { _id: id });
    setBusy(false); setCard({ name: "", number: "", exp: "", cvc: "" }); setPhone("");
    if (error) return setErr("Le paiement de test a échoué. Réessayez."); q.refetch();
  };
  return <Shell><div className="mx-auto max-w-xl px-5 py-14">
    <p className="text-xs uppercase tracking-widest text-primary">Paiement</p>
    {q.isPending ? <p className="mt-6 text-muted-foreground">Chargement…</p> : !r ? <p className="mt-6">Demande introuvable. <Link to="/collectionneur" className="text-primary">Retour à mes demandes</Link></p> : <>
      <h1 className="mt-3 font-display text-4xl">{serviceLabels[r.kind as ServiceKind]}</h1>
      {r.title && <p className="mt-2 text-muted-foreground">{r.title}</p>}
      {r.kind !== "other" && <div className="mt-6 flex items-baseline justify-between border-y border-border py-5"><span>Frais de dossier</span><span className="font-display text-3xl">{formatUsd(r.amount_usd ?? amount)}</span></div>}
      {r.payment_status !== "unpaid" ? <div role="status" className="mt-8"><Check className="size-9 text-success" /><p className="mt-3 font-display text-2xl">{r.payment_status === "paid" ? "Paiement reçu" : "Paiement de test enregistré"}</p><p className="mt-2 break-all text-sm text-muted-foreground">Référence {r.payment_ref}</p>{r.payment_status === "test_paid" && <p className="mt-2 text-sm text-muted-foreground">Aucun argent réel n’a été débité.</p>}<Button asChild variant="outline" className="mt-6"><Link to="/collectionneur">Retour à mes demandes</Link></Button></div>
      : r.kind === "other" ? <p className="mt-8 text-muted-foreground">Le montant d’une demande personnalisée est déterminé après examen. Aucun paiement ne peut être simulé depuis cette page.</p>
      : retour ? <p className="mt-8 text-muted-foreground">Confirmation du paiement en cours…</p>
      : mode === "choose" ? <div className="mt-8"><Button size="lg" onClick={pay} disabled={busy}><Smartphone />{busy ? "Ouverture…" : `Simuler le paiement de ${formatUsd(amount)}`}</Button><p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><Lock className="size-4" />MTN MoMo, Orange Money ou carte fictive — aucun débit.</p></div>
      : <form onSubmit={payTest} className="mt-8 space-y-4">
        <fieldset><legend className="text-sm font-medium">Moyen de paiement</legend><div className="mt-3 grid gap-2 sm:grid-cols-3">{([["mtn", "MTN MoMo", Smartphone], ["orange", "Orange Money", Smartphone], ["card", "Carte fictive", CreditCard]] as const).map(([value, label, Icon]) => <Button key={value} type="button" variant={method === value ? "default" : "outline"} aria-pressed={method === value} onClick={() => { setMethod(value); setErr(""); }}><Icon />{label}</Button>)}</div></fieldset>
        {method !== "card" ? <>
        <p className="border-l-2 border-gold bg-secondary p-3 text-sm">Simulation : utilisez seulement le numéro fictif +237 690 000 000. N’entrez jamais votre code secret.</p>
        <Input required aria-label="Numéro Mobile Money" inputMode="tel" autoComplete="off" placeholder="+237 690 000 000" maxLength={20} value={phone} onChange={(e) => setPhone(e.target.value)} className="h-11 bg-card" />
        </> : <>
        <p className="border-l-2 border-gold bg-secondary p-3 text-sm">Simulation : utilisez la carte 4242 4242 4242 4242, une date future et n’importe quel code à 3 chiffres. N’entrez pas de vraie carte.</p>
        <Input required aria-label="Nom sur la carte" placeholder="Nom sur la carte" maxLength={100} value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} className="h-11 bg-card" />
        <Input required aria-label="Numéro de carte" inputMode="numeric" autoComplete="off" placeholder="4242 4242 4242 4242" maxLength={19} value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value })} className="h-11 bg-card font-mono" />
        <div className="grid grid-cols-2 gap-4"><Input required aria-label="Expiration" placeholder="MM/AA" maxLength={5} autoComplete="off" value={card.exp} onChange={(e) => setCard({ ...card, exp: e.target.value })} className="h-11 bg-card" /><Input required aria-label="Code de sécurité" placeholder="CVC" inputMode="numeric" maxLength={4} autoComplete="off" value={card.cvc} onChange={(e) => setCard({ ...card, cvc: e.target.value })} className="h-11 bg-card" /></div>
        </>}
        <Button type="submit" size="lg" className="w-full" disabled={busy}><Lock />{busy ? "Traitement…" : `Payer ${formatUsd(amount)} (test)`}</Button>
      </form>}
      {err && <p role="alert" className="mt-4 text-sm text-destructive">{err}</p>}
    </>}
  </div></Shell>;
}