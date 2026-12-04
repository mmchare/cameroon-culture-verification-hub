import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FileText, Image, ExternalLink, CreditCard } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { replySchema } from "@/lib/contact";
import { supabase } from "@/integrations/supabase/client";
import { serviceLabels, categoryLabels } from "@/lib/collector";
import { Button } from "@/components/ui/button";
import type { Tables } from "@/integrations/supabase/types";

export function CollectorRequests({ userId, admin = false }: { userId?: string; admin?: boolean }) {
  const query = useQuery({
    queryKey: ["collector-requests", admin ? "admin" : userId],
    enabled: admin || !!userId,
    queryFn: async () => {
      let request = supabase.from("collector_requests").select("*").order("created_at", { ascending: false });
      if (!admin && userId) request = request.eq("user_id", userId);
      const { data, error } = await request;
      if (error) throw error;
      return data;
    },
  });
  return <section className="mt-14 border-t border-border pt-8">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-3xl">{admin ? "Dossiers collectionneurs" : "Mes demandes"}</h2><Button variant="ghost" onClick={() => query.refetch()} disabled={query.isFetching}>Actualiser</Button></div>
    {query.isPending && <p className="py-6 text-muted-foreground">Chargement des dossiers…</p>}
    {query.isError && <p role="alert" className="py-6 text-destructive">Impossible de charger les dossiers. Réessayez.</p>}
    {query.data?.length === 0 && <p className="py-6 text-muted-foreground">Aucune demande déposée.</p>}
    <div className="mt-5 space-y-4">{query.data?.map((request) => <RequestItem key={request.id} request={request} admin={admin} />)}</div>
  </section>;
}

function RequestItem({ request: r, admin }: { request: Tables<"collector_requests">; admin: boolean }) {
  const kind = r.kind as keyof typeof serviceLabels;
  const category = r.category as keyof typeof categoryLabels;
  return <details className="rounded-sm border border-border bg-card p-5">
    <summary className="cursor-pointer break-words"><span className="font-medium">{serviceLabels[kind] ?? r.kind}{r.title ? ` · ${r.title}` : ""}</span><span className="mt-2 block text-sm text-muted-foreground">{admin ? `${r.full_name} · ` : ""}{new Date(r.created_at).toLocaleDateString("fr-FR")}</span></summary>
    <div className="mt-5 border-t border-border pt-4">
      <p className="break-all text-xs text-muted-foreground">Dossier {r.id}</p>
      <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
        {[["Demandeur", r.full_name], ["E-mail", r.email], ["Téléphone", r.phone], ["Adresse", r.address], ["Catégorie", categoryLabels[category]], ["Matériaux", r.material], ["Dimensions", r.dimensions], ["Époque", r.era], ["Provenance", r.provenance], ["Description", r.description]].filter(([, value]) => value).map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-muted-foreground">{label}</dt><dd className="mt-1 whitespace-pre-wrap break-words">{value}</dd></div>)}
      </dl>
      <div className="mt-5 flex flex-wrap gap-3">{r.payment_ref && <p className="w-full break-all text-xs text-muted-foreground">Paiement {r.payment_ref}</p>}{r.image_path && <PrivateFile path={r.image_path} label="Photo" image />}{r.document_path && <PrivateFile path={r.document_path} label="Justificatif" />}</div>
      <Replies requestId={r.id} admin={admin} />
    </div>
  </details>;
}

function Replies({ requestId, admin }: { requestId: string; admin: boolean }) {
  const [body, setBody] = useState("");
  const [link, setLink] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const q = useQuery({ queryKey: ["request-replies", requestId], queryFn: async () => {
    const { data, error } = await supabase.from("request_replies").select("id,body,payment_url,created_at").eq("request_id", requestId).order("created_at");
    if (error) throw error; return data;
  } });
  const send = async () => {
    const parsed = replySchema.safeParse({ body, payment_url: link.trim() });
    if (!parsed.success) return setErr(parsed.error.issues[0]?.message ?? "Vérifiez la réponse.");
    setBusy(true); setErr("");
    const { error } = await supabase.from("request_replies").insert({ request_id: requestId, ...parsed.data });
    setBusy(false);
    if (error) return setErr("La réponse n’a pas été envoyée. Réessayez.");
    setBody(""); setLink(""); q.refetch();
  };
  return <div className="mt-6 border-t border-border pt-4">
    <h3 className="font-display text-xl">Messages d’ICOM</h3>
    {q.data?.length === 0 && <p className="mt-2 text-sm text-muted-foreground">{admin ? "Aucune réponse envoyée." : "Votre dossier est en cours d’examen. Réponse sous 72 h."}</p>}
    <div className="mt-3 space-y-3">{q.data?.map((m) => <div key={m.id} className="border-l-2 border-primary pl-4 text-sm"><p className="text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString("fr-FR")}</p><p className="mt-1 whitespace-pre-wrap break-words">{m.body}</p>{m.payment_url && <Button asChild size="sm" className="mt-3"><a href={m.payment_url} target="_blank" rel="noopener noreferrer"><CreditCard />Payer en ligne</a></Button>}</div>)}</div>
    {admin && <div className="mt-4 grid gap-3"><Textarea maxLength={5000} placeholder="Réponse au demandeur (frais, pièces manquantes, décision…)" value={body} onChange={(e) => setBody(e.target.value)} className="bg-background" /><Input type="url" placeholder="Lien de paiement sécurisé (facultatif, https://…)" value={link} onChange={(e) => setLink(e.target.value)} className="bg-background" />{err && <p role="alert" className="text-sm text-destructive">{err}</p>}<div><Button disabled={busy} onClick={send}>{busy ? "Envoi…" : "Envoyer la réponse"}</Button></div></div>}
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