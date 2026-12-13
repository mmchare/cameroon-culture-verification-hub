import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FileText, Image, ExternalLink, CreditCard, MessageSquare, Clock, Search, RefreshCw, Send } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { replySchema } from "@/lib/contact";
import { supabase } from "@/integrations/supabase/client";
import { openingFeePaymentUrl, serviceLabels, categoryLabels } from "@/lib/collector";
import { Button } from "@/components/ui/button";
import type { Tables } from "@/integrations/supabase/types";
import { matchesMessageSearch, responseDeadline } from "@/lib/request-tracking";

export function CollectorRequests({ userId, admin = false }: { userId?: string; admin?: boolean }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const query = useQuery({
    queryKey: ["collector-requests", admin ? "admin" : userId],
    enabled: admin || !!userId,
    queryFn: async () => {
      let request = supabase.from("collector_requests").select("*").order("created_at", { ascending: false });
      if (!admin && userId) request = request.eq("user_id", userId);
      const { data, error } = await request;
      if (error) throw error;
      if (!data?.length) return [];
      const { data: replies, error: replyError } = await supabase.from("request_replies").select("request_id,created_at").in("request_id", data.map((r) => r.id)).order("created_at", { ascending: false });
      if (replyError) throw replyError;
      const latest = new Map<string, string>();
      for (const reply of replies ?? []) if (!latest.has(reply.request_id)) latest.set(reply.request_id, reply.created_at);
      return data.map((r) => ({ ...r, latestReply: latest.get(r.id) ?? "" }));
    },
  });
  const items = query.data ?? [];
  const answered = items.filter((r) => r.latestReply).length;
  const visible = items.filter((r) => (filter === "all" || (filter === "answered" ? !!r.latestReply : !r.latestReply)) && matchesMessageSearch(search, [r.id, r.full_name, r.email, r.title, r.collection_name, serviceLabels[r.kind as keyof typeof serviceLabels] ?? r.kind]));
  return <section id="mes-demandes" className="mt-14 scroll-mt-24 border-t border-border pt-8">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-3xl">{admin ? "Dossiers collectionneurs" : "Mes demandes"}</h2><Button variant="ghost" onClick={() => query.refetch()} disabled={query.isFetching}><RefreshCw className={query.isFetching ? "motion-safe:animate-spin" : ""} />Actualiser</Button></div>
    <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground"><span>{items.length} dossier(s)</span><span className="flex items-center gap-2"><Clock className="size-4" />{items.length - answered} en attente de réponse</span><span className="flex items-center gap-2"><MessageSquare className="size-4" />{answered} avec réponse</span></div>
    <div className="mt-5 flex flex-wrap gap-3"><label className="relative min-w-0 flex-1 basis-64"><Search className="absolute left-3 top-3 size-4 text-muted-foreground" /><Input aria-label="Rechercher un dossier" placeholder={admin ? "Nom, e-mail, œuvre ou référence…" : "Démarche, œuvre ou référence…"} value={search} onChange={(e) => setSearch(e.target.value)} className="bg-card pl-9" /></label><select aria-label="Filtrer les dossiers" value={filter} onChange={(e) => setFilter(e.target.value)} className="h-9 max-w-full rounded-md border border-input bg-card px-3 text-sm"><option value="all">Tous les dossiers</option><option value="waiting">En attente de réponse</option><option value="answered">Avec réponse ICOM</option></select></div>
    {query.isPending && <p className="py-6 text-muted-foreground">Chargement des dossiers…</p>}
    {query.isError && <p role="alert" className="py-6 text-destructive">Impossible de charger les dossiers. Réessayez.</p>}
    {query.data?.length === 0 && <p className="py-6 text-muted-foreground">Aucune demande déposée.</p>}
    {!query.isPending && !query.isError && items.length > 0 && !visible.length && <p className="py-6 text-muted-foreground">Aucun dossier ne correspond à cette recherche.</p>}
    <div className="mt-5 space-y-4">{visible.map((request) => <RequestItem key={request.id} request={request} admin={admin} onReply={() => query.refetch()} />)}</div>
  </section>;
}

function RequestItem({ request: r, admin, onReply }: { request: Tables<"collector_requests"> & { latestReply: string }; admin: boolean; onReply: () => unknown }) {
  const kind = r.kind as keyof typeof serviceLabels;
  const category = r.category as keyof typeof categoryLabels;
  const requestTitle = r.kind === "card" ? r.collection_name : r.title;
  const feeRequired = r.opening_fee_amount !== null && r.opening_fee_currency !== null;
  const details: [string, string | number | null][] = r.kind === "card"
    ? [["Catégorie de carte", r.collector_card_type], ["Nom de la collection", r.collection_name], ["Nombre de pièces", r.piece_count], ["Origine de la collection", r.collection_origin], ["Valeur estimée", r.estimated_value && r.estimated_currency ? `${r.estimated_value} ${r.estimated_currency}` : null], ["Demandeur", r.full_name], ["E-mail", r.email], ["Téléphone", r.phone], ["Adresse", r.address]]
    : [["Demandeur", r.full_name], ["E-mail", r.email], ["Téléphone", r.phone], ["Adresse", r.address], ["Catégorie", categoryLabels[category]], ["Matériaux", r.material], ["Dimensions", r.dimensions], ["Époque", r.era], ["Provenance", r.provenance], ["Description", r.description]];
  return <details className="rounded-sm border border-border bg-card p-5">
    <summary className="cursor-pointer break-words"><span className="font-medium">{serviceLabels[kind] ?? r.kind}{requestTitle ? ` · ${requestTitle}` : ""}</span><span className="mt-2 block text-sm text-muted-foreground">{admin ? `${r.full_name} · ` : ""}{new Date(r.created_at).toLocaleDateString("fr-FR")}</span><span className={`mt-2 inline-flex items-center gap-2 text-sm ${r.latestReply ? "text-success" : "text-primary"}`}>{r.latestReply ? <MessageSquare className="size-4" /> : <Clock className="size-4" />}{r.latestReply ? "Réponse ICOM disponible" : feeRequired && r.payment_status === "unpaid" ? "En attente du paiement des frais d’ouverture" : "En attente d’examen"}</span></summary>
    <div className="mt-5 border-t border-border pt-4">
      <p className="break-all text-xs text-muted-foreground">Dossier {r.id}</p>
      {feeRequired && <p className="mt-3 text-sm text-muted-foreground">Frais d’ouverture : {r.opening_fee_amount} {r.opening_fee_currency}{r.payment_status === "unpaid" ? " · En attente de paiement avant examen." : ""}</p>}
      {!admin && feeRequired && r.payment_status === "unpaid" && <div className="mt-4"><Button asChild><a href={openingFeePaymentUrl} target="_blank" rel="noopener noreferrer"><CreditCard />Régler les frais d’ouverture · {r.opening_fee_amount} {r.opening_fee_currency}</a></Button><p className="mt-2 text-sm text-muted-foreground">Le paiement doit être vérifié par l’équipe ; le statut ne se met pas à jour automatiquement.</p></div>}
      {!r.latestReply && (!feeRequired || r.payment_status !== "unpaid") && <p className="mt-3 text-sm text-muted-foreground">Réponse attendue au plus tard le {responseDeadline(r.paid_at ?? r.created_at).toLocaleString("fr-FR")}. {Date.now() > responseDeadline(r.paid_at ?? r.created_at).getTime() && "Le délai annoncé est dépassé ; votre dossier reste en attente de réponse."}</p>}
      <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
        {details.filter(([, value]) => value !== null && value !== "").map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-muted-foreground">{label}</dt><dd className="mt-1 whitespace-pre-wrap break-words">{value}</dd></div>)}
      </dl>
      <div className="mt-5 flex flex-wrap gap-3">{r.payment_ref && <p className="w-full break-all text-xs text-muted-foreground">Paiement {r.payment_ref}</p>}{r.identity_photo_path && <PrivateFile path={r.identity_photo_path} label="Photo d’identité" image />}{r.image_path && <PrivateFile path={r.image_path} label="Photo de l’œuvre" image />}{r.document_path && <PrivateFile path={r.document_path} label="Justificatif" />}</div>
      <Replies requestId={r.id} email={r.email} admin={admin} onReply={onReply} />
    </div>
  </details>;
}

function Replies({ requestId, email, admin, onReply }: { requestId: string; email: string; admin: boolean; onReply: () => unknown }) {
  const [body, setBody] = useState("");
  const [link, setLink] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [emailHref, setEmailHref] = useState("");
  const q = useQuery({ queryKey: ["request-replies", requestId], queryFn: async () => {
    const { data, error } = await supabase.from("request_replies").select("id,body,payment_url,created_at").eq("request_id", requestId).order("created_at");
    if (error) throw error; return data;
  } });
  const send = async () => {
    if (busy) return;
    const parsed = replySchema.safeParse({ body, payment_url: link.trim() });
    if (!parsed.success) return setErr(parsed.error.issues[0]?.message ?? "Vérifiez la réponse.");
    setBusy(true); setErr(""); setSent(false);
    try {
      const { error } = await supabase.from("request_replies").insert({ request_id: requestId, ...parsed.data });
      if (error) throw error;
      const emailBody = [parsed.data.body, parsed.data.payment_url && `Lien de paiement : ${parsed.data.payment_url}`].filter(Boolean).join("\n\n");
      setEmailHref(`mailto:${email}?subject=${encodeURIComponent(`Suite à votre dossier ${requestId}`)}&body=${encodeURIComponent(emailBody)}`);
      setBody(""); setLink(""); setSent(true); await q.refetch(); onReply();
    } catch { setErr("La réponse n’a pas été enregistrée. Votre texte est conservé ; réessayez."); }
    finally { setBusy(false); }
  };
  return <div className="mt-6 border-t border-border pt-4">
    <h3 className="font-display text-xl">Messages d’ICOM</h3>
    {q.isPending && <p className="mt-2 text-sm text-muted-foreground">Chargement des messages…</p>}
    {q.isError && <div role="alert" className="mt-2 text-sm text-destructive">Impossible de charger les messages.<Button variant="ghost" size="sm" onClick={() => q.refetch()}>Réessayer</Button></div>}
    {q.data?.length === 0 && <p className="mt-2 text-sm text-muted-foreground">{admin ? "Aucune réponse envoyée." : "Le lien de paiement des frais d’ouverture apparaîtra ici. L’examen commence après confirmation du paiement."}</p>}
    <div className="mt-3 space-y-3">{q.data?.map((m) => <div key={m.id} className="border-l-2 border-primary pl-4 text-sm"><p className="text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString("fr-FR")}</p><p className="mt-1 whitespace-pre-wrap break-words">{m.body}</p>{m.payment_url && <Button asChild size="sm" className="mt-3"><a href={m.payment_url} target="_blank" rel="noopener noreferrer"><CreditCard />Payer en ligne</a></Button>}</div>)}</div>
    {admin && <form className="mt-4 grid gap-3" onSubmit={(e) => { e.preventDefault(); void send(); }}><label className="grid gap-2 text-sm">Réponse au demandeur<Textarea required minLength={2} maxLength={5000} placeholder="Indiquez si le dossier est conforme et, si oui, le montant final à régler pour le finaliser…" value={body} onChange={(e) => { setBody(e.target.value); setSent(false); }} className="bg-background" /></label><label className="grid gap-2 text-sm">Lien de paiement HTTPS (facultatif)<Input type="url" placeholder="Lien pour régler les frais de finalisation (distincts des 300 EUR)" value={link} onChange={(e) => { setLink(e.target.value); setSent(false); }} className="bg-background" /></label>{err && <p role="alert" className="text-sm text-destructive">{err}</p>}{sent && <><p role="status" className="text-sm text-success">Réponse enregistrée dans l’espace du demandeur. Préparez aussi l’e-mail et envoyez-le depuis votre messagerie.</p><Button asChild variant="outline"><a href={emailHref}><Send />Préparer l’e-mail au demandeur</a></Button></>}<div><Button type="submit" disabled={busy}><Send />{busy ? "Enregistrement…" : "Envoyer la réponse"}</Button></div></form>}
  </div>;
}

function PrivateFile({ path, label, image = false }: { path: string; label: string; image?: boolean }) {
  const [url, setUrl] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  return <div>
    {url ? <Button asChild variant="outline"><a href={url} target="_blank" rel="noopener noreferrer">{label}<ExternalLink /></a></Button> : <Button variant="outline" disabled={state === "loading"} onClick={async () => {
      setState("loading");
      try {
        const { data, error } = await supabase.storage.from("collector-documents").createSignedUrl(path, 300);
        if (error || !data) { setState("error"); return; }
        setUrl(data.signedUrl); setState("idle");
      } catch { setState("error"); }
    }}>{image ? <Image /> : <FileText />}{state === "loading" ? "Chargement…" : label}</Button>}
    {state === "error" && <p role="alert" className="text-sm text-destructive">Pièce indisponible. Réessayez.</p>}
  </div>;
}