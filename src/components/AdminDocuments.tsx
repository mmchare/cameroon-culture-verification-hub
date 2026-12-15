import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { FileText, Sparkles, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { documentFilesError, maxDocumentFiles, mergeFiles, publishSchema } from "@/lib/documents";
import { DocumentFiles } from "@/components/DocumentFiles";
import { attachmentRows, untypedDb, uploadDocumentFiles } from "@/lib/document-upload";
import { generateDocumentDescription } from "@/lib/documents.functions";

type Doc = { id: string; ref: string; title: string; description: string; admin_notes: string; file_name: string; file_path: string; mime_type: string; status: string; doc_type: string; holder: string; reserves: string };
const docColumns = "id,ref,title,description,admin_notes,file_name,file_path,mime_type,status,doc_type,holder,reserves";

export function AdminDocuments({ userId }: { userId: string }) {
  const cache = useQueryClient();
  const generate = useServerFn(generateDocumentDescription);
  const [files, setFiles] = useState<File[]>([]);
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState<Doc | null>(null);
  const docs = useQuery({ queryKey: ["document-records"], queryFn: async () => {
    const { data, error } = await supabase.from("document_records").select(docColumns).order("created_at", { ascending: false });
    if (error) throw error; return data as Doc[];
  } });
  const ai = useMutation({ mutationFn: (d: { id: string; notes: string }) => generate({ data: d }), onSettled: () => cache.invalidateQueries({ queryKey: ["document-records"] }) });

  const runAi = async (doc: Doc, n: string) => {
    setErr("");
    const res = await ai.mutateAsync({ id: doc.id, notes: n }).catch((e) => ({ error: e instanceof Error ? e.message : "L’analyse a échoué." }));
    if (res.error) return setErr(res.error);
    if ("description" in res) setEdit({ ...doc, admin_notes: n, title: res.title || doc.title, description: res.description, doc_type: res.doc_type || doc.doc_type, reserves: res.reserves });
  };
  const create = async (e: React.FormEvent) => {
    e.preventDefault(); const problem = documentFilesError(files); if (problem) return setErr(problem);
    setBusy(true); setErr("");
    let uploaded: Awaited<ReturnType<typeof uploadDocumentFiles>>;
    try { uploaded = await uploadDocumentFiles(userId, files); }
    catch (x) { setBusy(false); return setErr(x instanceof Error ? x.message : "Le téléchargement a échoué. Réessayez."); }
    const main = uploaded[0];
    if (!main) { setBusy(false); return setErr("Ajoutez au moins une photo ou un document PDF."); }
    const { data, error } = await supabase.from("document_records").insert({ file_path: main.path, file_name: main.name, mime_type: main.type, admin_notes: notes.trim() }).select(docColumns).single();
    if (error || !data) { await supabase.storage.from("admin-documents").remove(uploaded.map((u) => u.path)); setBusy(false); return setErr("La fiche n’a pas été créée."); }
    // Liste des pièces : le premier fichier reste le fichier principal de la fiche.
    const attach = await untypedDb.from("document_attachments").insert(attachmentRows(data.id, uploaded));
    let warning = "";
    if (attach.error && uploaded.length > 1) {
      await supabase.storage.from("admin-documents").remove(uploaded.slice(1).map((u) => u.path));
      warning = "La fiche est créée avec son fichier principal seulement : les autres fichiers n’ont pas pu être enregistrés.";
    }
    setFiles([]); (e.target as HTMLFormElement).reset(); await cache.invalidateQueries({ queryKey: ["document-records"] }); setBusy(false);
    setEdit(data as Doc); await runAi(data as Doc, notes.trim()); setNotes("");
    if (warning) setErr((previous) => (previous ? `${previous} ${warning}` : warning));
  };
  const save = async (publish: boolean) => {
    if (!edit) return; setErr("");
    if (publish) { const r = publishSchema.safeParse(edit); if (!r.success) return setErr(r.error.issues[0]?.message ?? "Fiche incomplète."); }
    const { error } = await supabase.from("document_records").update({ title: edit.title.trim(), description: edit.description.trim(), admin_notes: edit.admin_notes.trim(), doc_type: edit.doc_type.trim(), holder: edit.holder.trim(), reserves: edit.reserves.trim(), status: publish ? "published" : "draft" }).eq("id", edit.id);
    if (error) return setErr("L’enregistrement a échoué.");
    await cache.invalidateQueries({ queryKey: ["document-records"] }); setEdit(null);
  };

  return <section className="mt-14">
    <h2 className="font-display text-3xl">Fiches documentaires</h2>
    <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Déposez une ou plusieurs photos ou PDF (jusqu’à {maxDocumentFiles} fichiers par fiche) : Groq propose une description à relire avant publication, à partir du premier fichier. Le texte des PDF est extrait et leur première page peut être analysée en image. Après la mise à jour SQL, la base attribue automatiquement une référence au format UNESCO-ICOM-CM-AAAA-00001. Le public ne voit la fiche qu’après publication.</p>
    <form onSubmit={create} className="mt-6 grid gap-4 border border-border bg-card p-5 md:grid-cols-2">
      <label className="block text-sm"><span className="flex items-center gap-2"><Upload className="size-4" />Photos ou documents *</span><Input type="file" multiple accept="image/jpeg,image/png,image/webp,application/pdf" className="mt-3 h-auto py-3" onChange={(e) => { const added = Array.from(e.target.files ?? []); e.target.value = ""; if (added.length === 0) return; const list = mergeFiles(files, added); setErr(documentFilesError(list) ?? ""); setFiles(list); }} /><span className="mt-2 block text-xs text-muted-foreground">JPG, PNG, WebP ou PDF · 10 Mo maximum par fichier · {maxDocumentFiles} fichiers maximum</span></label>
      <label className="block text-sm"><span>Informations complémentaires pour l’IA</span><Textarea maxLength={6000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Origine, ethnie, matériaux, historique connu…" className="mt-3 min-h-24" /></label>
      {files.length > 0 && <ul className="divide-y divide-border border border-border bg-background text-sm md:col-span-2">{files.map((f, i) => <li key={`${f.name}:${f.size}:${f.lastModified}`} className="flex items-center gap-3 p-3"><FileText className="size-4 shrink-0" /><span className="min-w-0 flex-1 truncate">{f.name}</span><span className="shrink-0 font-mono text-xs text-muted-foreground">{i === 0 ? "Principal" : `Pièce ${i + 1}`}</span><button type="button" aria-label={`Retirer ${f.name}`} className="shrink-0 text-muted-foreground hover:text-destructive" onClick={() => { const list = files.filter((_, j) => j !== i); setFiles(list); setErr(list.length ? documentFilesError(list) ?? "" : ""); }}><X className="size-4" /></button></li>)}</ul>}
      <div className="md:col-span-2"><Button type="submit" disabled={busy || ai.isPending}><Sparkles />{busy ? "Dépôt…" : ai.isPending ? "Analyse en cours…" : "Déposer et générer la description"}</Button></div>
    </form>
    {err && <p role="alert" className="mt-3 text-sm text-destructive">{err}</p>}
    {edit && <div className="mt-6 space-y-4 border-l-2 border-primary bg-secondary/50 p-5">
      <p className="font-mono text-sm">Identifiant : {edit.ref}</p>
      <DocumentFiles key={edit.id} doc={edit} userId={userId} />
      <label className="block text-sm">Titre<Input value={edit.title} maxLength={200} onChange={(e) => setEdit({ ...edit, title: e.target.value })} className="mt-2 bg-card" /></label>
      <div className="grid gap-4 md:grid-cols-2"><label className="block text-sm">Type de document<Input value={edit.doc_type} maxLength={120} onChange={(e) => setEdit({ ...edit, doc_type: e.target.value })} className="mt-2 bg-card" /></label><label className="block text-sm">Détenteur / titulaire (public)<Input value={edit.holder} maxLength={200} onChange={(e) => setEdit({ ...edit, holder: e.target.value })} className="mt-2 bg-card" /></label></div>
      <label className="block text-sm">Avis de réserve — éléments manquants (public)<Textarea value={edit.reserves} maxLength={4000} onChange={(e) => setEdit({ ...edit, reserves: e.target.value })} placeholder="Laisser vide si le dossier est complet." className="mt-2 min-h-24 bg-card" /></label>
      <label className="block text-sm">Description publique<Textarea value={edit.description} maxLength={10000} onChange={(e) => setEdit({ ...edit, description: e.target.value })} className="mt-2 min-h-56 bg-card" /></label>
      <label className="block text-sm">Informations complémentaires (privées)<Textarea value={edit.admin_notes} maxLength={6000} onChange={(e) => setEdit({ ...edit, admin_notes: e.target.value })} className="mt-2 min-h-20 bg-card" /></label>
      <div className="flex flex-wrap gap-3"><Button variant="outline" disabled={ai.isPending} onClick={() => runAi(edit, edit.admin_notes)}><Sparkles />{ai.isPending ? "Analyse…" : "Régénérer avec ces informations"}</Button><Button variant="outline" onClick={() => save(false)}>Enregistrer le brouillon</Button><Button onClick={() => save(true)}>Publier la fiche</Button><Button variant="ghost" onClick={() => setEdit(null)}>Fermer</Button></div>
    </div>}
    <div className="mt-6 divide-y divide-border border border-border bg-card">
      {docs.data?.length === 0 && <p className="p-4 text-sm text-muted-foreground">Aucune fiche pour le moment.</p>}
      {docs.data?.map((d) => <div key={d.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4 text-sm"><div className="min-w-0"><p className="flex items-center gap-2 font-medium"><FileText className="size-4 shrink-0" /><span className="truncate">{d.title || d.file_name}</span></p><p className="mt-1 font-mono text-xs text-muted-foreground">{d.ref} · {d.status === "published" ? "Publiée" : "Brouillon"}</p></div><Button size="sm" variant="outline" onClick={() => { setErr(""); setEdit(d); }}>Ouvrir</Button></div>)}
    </div>
  </section>;
}
