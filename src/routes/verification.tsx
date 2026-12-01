import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ShieldAlert, ShieldCheck, ShieldQuestion } from "lucide-react";
import { PageHero, Shell } from "@/components/Shell";
import { supabase } from "@/integrations/supabase/client";
import { normalizeRef } from "@/lib/documents";

type Doc = { ref: string; title: string; description: string; created_at: string; doc_type: string; holder: string; reserves: string; file_path: string; mime_type: string };
type Certificate = { ref: string; holder: string; object: string; issued: string; status: string };

export const Route = createFileRoute("/verification")({
  head: () => ({ meta: [
    { title: "Vérifier un certificat — ICOM Cameroun" },
    { name: "description", content: "Vérifiez l'authenticité d'un certificat ou document patrimonial délivré par ICOM Cameroun." },
    { property: "og:title", content: "Vérification de certificats — ICOM Cameroun" },
    { property: "og:description", content: "Saisissez la référence pour authentifier un document." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Verification,
});

function Verification() {
  const [ref, setRef] = useState("");
  const [result, setResult] = useState<Certificate | null | undefined>(undefined);
  const [doc, setDoc] = useState<Doc | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <Shell>
      <PageHero eyebrow="Authentification" title="Vérifier un certificat ou un document" intro="Saisissez la référence figurant sur le document (ex. ICOM-CM-2026-00128) pour confirmer son authenticité." />
      <div className="mx-auto max-w-3xl px-5 py-14">
        <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); setDoc(null); const r = normalizeRef(ref); const [c, d] = await Promise.all([supabase.rpc("verify_certificate", { _ref: r }), supabase.rpc("verify_document", { _ref: r })]); setBusy(false); const found = d.data?.[0] ?? null; setDoc(found); setResult(c.data?.[0] ?? (found ? undefined : null)); }} className="flex flex-col gap-3 sm:flex-row">
          <input value={ref} onChange={(e) => setRef(e.target.value)} required aria-label="Référence ou identifiant" placeholder="Référence ou identifiant (ICOM-DOC-…)" className="flex-1 rounded-sm border border-input bg-card px-4 py-3 font-mono uppercase tracking-wider outline-none focus:border-primary" />
          <button disabled={busy} className="rounded-sm bg-primary px-8 py-3 text-primary-foreground hover:opacity-90 disabled:opacity-50">{busy ? "Recherche…" : "Vérifier"}</button>
        </form>
        {result === null && <Box icon={<ShieldQuestion />} tone="muted" title="Référence introuvable" text="Aucun document ne correspond à cette référence. Vérifiez la saisie ou contactez ICOM Cameroun." />}
        {result && (result.status === "valide"
          ? <Box icon={<ShieldCheck />} tone="ok" title="Document authentique" text={`${result.object} — délivré à ${result.holder} le ${new Date(result.issued).toLocaleDateString("fr-FR")}.`} />
          : <Box icon={<ShieldAlert />} tone="bad" title="Certificat révoqué" text={`Ce certificat (${result.object}) n'est plus valide. Signalez tout usage.`} />)}
        {doc && <DocResult doc={doc} />}
      </div>
    </Shell>
  );
}

function Box({ icon, tone, title, text }: { icon: React.ReactNode; tone: "ok" | "bad" | "muted"; title: string; text: string }) {
  const c = tone === "ok" ? "border-success text-success" : tone === "bad" ? "border-destructive text-destructive" : "border-border text-muted-foreground";
  return (
    <div className={`mt-8 flex gap-4 border-l-4 bg-card p-6 ${c}`}>{icon}<div><p className="font-display text-2xl">{title}</p><p className="mt-1 text-foreground">{text}</p></div></div>
  );
}

function DocResult({ doc }: { doc: Doc }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    let live = true; setUrl("");
    supabase.storage.from("admin-documents").createSignedUrl(doc.file_path, 3600).then(({ data }) => { if (live && data) setUrl(data.signedUrl); });
    return () => { live = false; };
  }, [doc.file_path]);
  const pdf = doc.mime_type === "application/pdf";
  const fields: [string, string][] = [["Type de document", doc.doc_type || "Fiche documentaire"], ["Émetteur", "Comité national ICOM-UNESCO Cameroun"], ...(doc.holder ? [["Détenteur / titulaire", doc.holder] as [string, string]] : []), ["Publiée le", new Date(doc.created_at).toLocaleDateString("fr-FR")]];
  return <article className="mt-8 border border-foreground bg-card">
    <div className="flex items-center justify-between gap-3 bg-foreground px-6 py-4 font-mono text-xs uppercase tracking-[0.2em] text-background"><span>✓ Fiche référencée</span><span className="truncate">{doc.ref}</span></div>
    <div className="p-6 md:p-8">
      <h2 className="font-display text-3xl md:text-4xl">{doc.title}</h2>
      {doc.reserves && <div role="note" className="mt-6 border-l-4 border-destructive bg-secondary p-5"><p className="font-mono text-xs uppercase tracking-[0.2em] text-destructive">Avis de réserve</p><p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{doc.reserves}</p></div>}
      <dl className="mt-8 space-y-5">{fields.map(([k, v]) => <div key={k}><dt className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">{k}</dt><dd className="mt-1">{v}</dd></div>)}
        <div><dt className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Notice</dt><dd className="mt-1 whitespace-pre-line leading-relaxed">{doc.description}</dd></div></dl>
    </div>
    <div className="border-t border-border bg-secondary/50 p-6 md:p-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Pièce et constat visuel</p>
      <div className="mt-4 border border-border bg-card p-3">
        {!url ? <p className="p-6 text-sm text-muted-foreground">Chargement de la pièce…</p>
          : pdf ? <><iframe src={url} title={`Document ${doc.ref}`} className="h-[70vh] w-full" /><a href={url} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm text-primary">Ouvrir le PDF dans un nouvel onglet</a></>
          : <a href={url} target="_blank" rel="noreferrer"><img src={url} alt={doc.title} className="mx-auto max-h-[70vh] w-auto object-contain" /></a>}
      </div>
      <p className="mt-5 text-xs text-muted-foreground">Fiche descriptive rédigée avec assistance et relue par l’administration ; elle ne vaut ni certificat d’authenticité ni titre de propriété.</p>
    </div>
  </article>;
}
