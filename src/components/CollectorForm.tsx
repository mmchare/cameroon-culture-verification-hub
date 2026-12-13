import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Check, ShieldCheck, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { attachmentError, categoryLabels, emptyRequest, requestSchema, serviceLabels, type RequestForm, type ServiceKind } from "@/lib/collector";

export function CollectorForm({ userId, email }: { userId: string; email: string }) {
  const cache = useQueryClient();
  const [form, setForm] = useState<RequestForm>({ ...emptyRequest, email });
  const [image, setImage] = useState<File | null>(null);
  const [document, setDocument] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState("");
  const [consent, setConsent] = useState(false);
  const artwork = form.kind === "artwork" || form.kind === "ownership";
  useEffect(() => {
    if (!image) { setPreview(""); return; }
    const url = URL.createObjectURL(image); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);
  const update = (key: keyof RequestForm, value: string) => setForm((old) => ({ ...old, [key]: value }));
  const validate = () => {
    const result = requestSchema.safeParse(form);
    const issue = !result.success ? result.error.issues[0]?.message : attachmentError(image, "image", artwork) ?? attachmentError(document, "document", form.kind === "ownership");
    if (issue) { setError(issue); return false; }
    if (!consent) { setError("Confirmez l’exactitude des informations et votre droit de déposer ces pièces."); return false; }
    setError(""); return true;
  };
  const submit = async () => {
    if (!validate() || busy) return;
    setBusy(true);
    const id = crypto.randomUUID();
    const paths: string[] = [];
    let inserted = false;
    try {
      const upload = async (file: File | null, role: string) => {
        if (!file) return "";
        const extension = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" } as Record<string, string>)[file.type];
        if (!extension) throw new Error("Format non accepté.");
        const path = `${userId}/${id}/${role}.${extension}`;
        const { error: uploadError } = await supabase.storage.from("collector-documents").upload(path, file, { contentType: file.type, upsert: false });
        if (uploadError) throw new Error("Le téléchargement d’une pièce a échoué. Réessayez.");
        paths.push(path); return path;
      };
      const image_path = await upload(artwork ? image : null, "photo");
      const document_path = await upload(artwork ? document : null, "justificatif");
      const data = requestSchema.parse(form);
      const { error: insertError } = await supabase.from("collector_requests").insert({ ...data, id, user_id: userId, image_path, document_path });
      if (insertError) throw new Error("La demande n’a pas été enregistrée. Vérifiez votre connexion et réessayez.");
      inserted = true; setReference(id); setStep(3);
      await cache.invalidateQueries({ queryKey: ["collector-requests"] });
    } catch (err) {
      if (!inserted && paths.length) await supabase.storage.from("collector-documents").remove(paths);
      setError(err instanceof Error ? err.message : "Un problème est survenu. Réessayez.");
    } finally { setBusy(false); }
  };
  if (step === 3) return <div role="status" className="py-8">
    <Check className="size-10 text-success" /><h2 className="mt-4 font-display text-4xl">Demande enregistrée</h2>
    <p className="mt-4">{serviceLabels[form.kind]}{form.title && ` · ${form.title}`}</p><p className="mt-2 break-all text-sm text-muted-foreground">Dossier {reference}</p>
    <div className="mt-6 border-l-2 border-primary pl-5"><p className="font-medium">Votre demande a bien été transmise à ICOM UNESCO Cameroun.</p><p className="mt-2 text-sm text-muted-foreground">Vous recevrez une réponse sous 72 h dans « Mes demandes », ci-dessous. Si des frais s’appliquent, un lien de paiement sécurisé vous y sera transmis. Cette demande ne constitue ni une carte délivrée, ni un titre de propriété validé.</p></div><Button variant="outline" className="mt-7" onClick={() => { setForm({ ...emptyRequest, email }); setImage(null); setDocument(null); setConsent(false); setError(""); setStep(1); }}>Nouvelle demande<ArrowRight /></Button>
  </div>;
  return <div>
    <ol className="mb-8 flex flex-wrap gap-5 border-b border-border pb-5 text-sm"><li className={step === 1 ? "font-semibold text-primary" : "text-muted-foreground"}>01 · Informations</li><li className={step === 2 ? "font-semibold text-primary" : "text-muted-foreground"}>02 · Récapitulatif</li><li className="text-muted-foreground">03 · Dépôt</li></ol>
    {step === 1 ? <form onSubmit={(event) => { event.preventDefault(); if (validate()) setStep(2); }}>
      <fieldset><legend className="mb-4 font-display text-2xl">Votre démarche</legend><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{(Object.keys(serviceLabels) as ServiceKind[]).map((kind) => <label key={kind} className={`flex cursor-pointer items-start gap-3 rounded-sm border p-4 text-sm ${form.kind === kind ? "border-primary bg-secondary" : "border-border bg-card"}`}><input type="radio" name="service" value={kind} checked={form.kind === kind} onChange={() => { update("kind", kind); setError(""); }} className="mt-1 accent-primary" /><span>{serviceLabels[kind]}</span></label>)}</div></fieldset>
      <h2 className="mb-5 mt-9 font-display text-2xl">Vos coordonnées</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        {([ ["full_name", "Nom complet", "text", 150], ["email", "Adresse e-mail", "email", 255], ["phone", "Téléphone", "tel", 30], ["address", "Adresse complète", "text", 500] ] as const).map(([key, label, type, max]) => <label key={key} className="space-y-2 text-sm"><span>{label} *</span><Input required type={type} maxLength={max} value={form[key]} onChange={(e) => update(key, e.target.value)} className="h-11 bg-card" /></label>)}
      </div>
      {artwork && <>
        <h2 className="mb-5 mt-9 font-display text-2xl">L’œuvre</h2><div className="grid gap-5 sm:grid-cols-2">
          <label className="space-y-2 text-sm"><span>Titre ou désignation *</span><Input required maxLength={200} value={form.title} onChange={(e) => update("title", e.target.value)} className="h-11 bg-card" /></label>
          <label className="space-y-2 text-sm"><span>Catégorie *</span><select required value={form.category} onChange={(e) => update("category", e.target.value)} className="h-11 w-full rounded-md border border-input bg-card px-3"><option value="">Choisir une catégorie</option>{Object.entries(categoryLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
          {([["material", "Matériaux", "Bois, bronze, toile…", 200], ["dimensions", "Dimensions et unité", "Hauteur × largeur × profondeur en cm", 100], ["era", "Époque ou date estimée", "XIXᵉ siècle, 1950…", 100]] as const).map(([key, label, hint, max]) => <label key={key} className="space-y-2 text-sm"><span>{label} *</span><Input required maxLength={max} placeholder={hint} value={form[key]} onChange={(e) => update(key, e.target.value)} className="h-11 bg-card" /></label>)}
        </div><div className="mt-5 grid gap-5">
          <label className="space-y-2 text-sm"><span>Provenance et mode d’acquisition *</span><Textarea required minLength={10} maxLength={2000} value={form.provenance} onChange={(e) => update("provenance", e.target.value)} className="min-h-24 bg-card" /></label>
          <label className="space-y-2 text-sm"><span>Description et état de conservation *</span><Textarea required minLength={10} maxLength={3000} value={form.description} onChange={(e) => update("description", e.target.value)} className="min-h-24 bg-card" /></label>
        </div>
        <h2 className="mb-5 mt-9 font-display text-2xl">Pièces jointes</h2><div className="grid items-start gap-5 sm:grid-cols-2">
          <div><label className="block text-sm"><span className="flex items-center gap-2"><Upload className="size-4" />Photo de l’œuvre *</span><Input type="file" accept="image/jpeg,image/png,image/webp" className="mt-3 h-auto bg-card py-3" onChange={(e) => { const file = e.target.files?.[0] ?? null; const problem = attachmentError(file, "image", true); if (problem) { setError(problem); e.target.value = ""; setImage(null); } else { setError(""); setImage(file); } }} /></label><p className="mt-2 text-xs text-muted-foreground">JPG, PNG ou WebP · 10 Mo maximum</p>{preview && <div className="relative mt-3"><img src={preview} alt="Photo de votre œuvre" className="h-48 w-full border border-border bg-card object-contain" /><Button type="button" size="icon" variant="secondary" aria-label="Retirer la photo" className="absolute right-2 top-2" onClick={() => setImage(null)}><X /></Button></div>}</div>
          <div><label className="block text-sm"><span className="flex items-center gap-2"><Upload className="size-4" />Justificatif de propriété {form.kind === "ownership" ? "*" : "(facultatif)"}</span><Input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="mt-3 h-auto bg-card py-3" onChange={(e) => { const file = e.target.files?.[0] ?? null; const problem = attachmentError(file, "document", form.kind === "ownership"); if (problem) { setError(problem); e.target.value = ""; setDocument(null); } else { setError(""); setDocument(file); } }} /></label><p className="mt-2 text-xs text-muted-foreground">Facture, attestation de cession ou succession · PDF ou image · 10 Mo maximum</p>{document && <p className="mt-3 break-all text-sm">{document.name}<Button variant="ghost" type="button" size="icon" aria-label="Retirer le justificatif" onClick={() => setDocument(null)}><X /></Button></p>}</div>
        </div>
      </>}
      {form.kind === "other" && <div className="mt-9 grid gap-5">
        <h2 className="font-display text-2xl">Décrivez votre besoin</h2>
        <label className="space-y-2 text-sm"><span>Que souhaitez-vous enregistrer ou créer ? *</span><Input required minLength={2} maxLength={200} value={form.title} onChange={(e) => update("title", e.target.value)} className="h-11 bg-card" /></label>
        <label className="space-y-2 text-sm"><span>Informations utiles pour traiter votre demande *</span><Textarea required minLength={10} maxLength={3000} value={form.description} onChange={(e) => update("description", e.target.value)} className="min-h-32 bg-card" /></label>
      </div>}
      <label className="mt-8 flex items-start gap-3 text-sm"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 accent-primary" /><span>Je certifie l’exactitude des informations et dispose des droits nécessaires pour déposer les pièces fournies.</span></label>
      {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
      <Button type="submit" size="lg" className="mt-6">Vérifier ma demande<ArrowRight /></Button>
    </form> : <div>
      <h2 className="font-display text-3xl">{serviceLabels[form.kind]}</h2><dl className="mt-6 grid gap-5 text-sm sm:grid-cols-2">{Object.entries(form).filter(([key, value]) => key !== "kind" && value && (form.kind !== "card" || ["full_name", "email", "phone", "address"].includes(key))).map(([key, value]) => <div key={key} className="min-w-0"><dt className="text-muted-foreground">{({ full_name: "Nom", email: "E-mail", phone: "Téléphone", address: "Adresse", title: form.kind === "other" ? "Besoin" : "Œuvre", category: "Catégorie", material: "Matériaux", dimensions: "Dimensions", era: "Époque", provenance: "Provenance", description: form.kind === "other" ? "Informations fournies" : "Description" } as Record<string, string>)[key]}</dt><dd className="mt-1 whitespace-pre-wrap break-words">{key === "category" ? categoryLabels[value as keyof typeof categoryLabels] : value}</dd></div>)}</dl>
      {artwork && <p className="mt-5 break-words text-sm">Photo : {image?.name}{document && ` · Justificatif : ${document.name}`}</p>}
      <div className="mt-7 border-y border-border py-5"><p className="font-medium">Aucun paiement à cette étape</p><p className="mt-2 text-sm text-muted-foreground">L’équipe examine votre dossier et vous répond sous 72 h. Les frais éventuels sont fixés après examen et réglés via un lien de paiement sécurisé.</p></div>
      {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
      <div className="mt-7 flex flex-wrap gap-3"><Button variant="outline" disabled={busy} onClick={() => setStep(1)}><ArrowLeft />Modifier</Button><Button disabled={busy} onClick={submit}>{busy ? "Enregistrement…" : "Envoyer la demande"}<ShieldCheck /></Button></div>
    </div>}
  </div>;
}