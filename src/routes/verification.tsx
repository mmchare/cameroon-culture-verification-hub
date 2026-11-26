import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ShieldAlert, ShieldCheck, ShieldQuestion } from "lucide-react";
import { PageHero, Shell } from "@/components/Shell";
import { supabase } from "@/integrations/supabase/client";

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
  return (
    <Shell>
      <PageHero eyebrow="Authentification" title="Vérifier un certificat ou un document" intro="Saisissez la référence figurant sur le document (ex. ICOM-CM-2026-00128) pour confirmer son authenticité." />
      <div className="mx-auto max-w-3xl px-5 py-14">
        <form onSubmit={async (e) => { e.preventDefault(); const { data } = await supabase.rpc("verify_certificate", { _ref: ref }); setResult(data?.[0] ?? null); }} className="flex flex-col gap-3 sm:flex-row">
          <input value={ref} onChange={(e) => setRef(e.target.value)} required placeholder="Référence du certificat" className="flex-1 rounded-sm border border-input bg-card px-4 py-3 font-mono uppercase tracking-wider outline-none focus:border-primary" />
          <button className="rounded-sm bg-primary px-8 py-3 text-primary-foreground hover:opacity-90">Vérifier</button>
        </form>
        {result === null && <Box icon={<ShieldQuestion />} tone="muted" title="Référence introuvable" text="Aucun document ne correspond à cette référence. Vérifiez la saisie ou contactez ICOM Cameroun." />}
        {result && (result.status === "valide"
          ? <Box icon={<ShieldCheck />} tone="ok" title="Document authentique" text={`${result.object} — délivré à ${result.holder} le ${new Date(result.issued).toLocaleDateString("fr-FR")}.`} />
          : <Box icon={<ShieldAlert />} tone="bad" title="Certificat révoqué" text={`Ce certificat (${result.object}) n'est plus valide. Signalez tout usage.`} />)}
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
