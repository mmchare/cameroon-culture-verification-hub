import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { BUCKET, attachmentRows, untypedDb, uploadDocumentFiles } from "@/lib/document-upload";
import {
  attachmentsOf,
  documentFilesError,
  maxDocumentFiles,
  type DocumentAttachment,
} from "@/lib/documents";

type Props = {
  doc: { id: string; file_path: string; file_name: string; mime_type: string };
  userId: string;
};

/** Liste les fichiers d'une fiche et permet d'en ajouter ou d'en retirer (sauf le principal). */
export function DocumentFiles({ doc, userId }: Props) {
  const cache = useQueryClient();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const key = ["document-attachments", doc.id];
  const list = useQuery({
    queryKey: key,
    retry: false,
    queryFn: async () => {
      const { data, error } = await untypedDb
        .from("document_attachments")
        .select("id,file_path,file_name,mime_type,position")
        .eq("document_id", doc.id)
        .order("position");
      if (error) throw error;
      return (data ?? []) as DocumentAttachment[];
    },
  });
  const attachments = attachmentsOf({ ...doc, attachments: list.data });
  const full = attachments.length >= maxDocumentFiles;

  const add = async (input: HTMLInputElement) => {
    const files = Array.from(input.files ?? []);
    input.value = "";
    if (files.length === 0) return;
    const problem = documentFilesError(files);
    if (problem) return setErr(problem);
    if (attachments.length + files.length > maxDocumentFiles) {
      return setErr(`Une fiche peut contenir ${maxDocumentFiles} fichiers au maximum.`);
    }
    setBusy(true);
    setErr("");
    try {
      const uploaded = await uploadDocumentFiles(userId, files);
      const stored = list.data ?? [];
      const last = stored.reduce((max, a) => Math.max(max, a.position), 0);
      const rows = [
        // Fiche sans liste de pièces : on enregistre d'abord son fichier principal.
        ...(stored.length === 0
          ? [
              {
                document_id: doc.id,
                file_path: doc.file_path,
                file_name: doc.file_name,
                mime_type: doc.mime_type,
                position: 1,
              },
            ]
          : []),
        ...attachmentRows(doc.id, uploaded, Math.max(last, stored.length === 0 ? 1 : 0) + 1),
      ];
      const { error } = await untypedDb.from("document_attachments").insert(rows);
      if (error) {
        await supabase.storage.from(BUCKET).remove(uploaded.map((u) => u.path));
        setErr("Les fichiers n’ont pas pu être ajoutés à la fiche.");
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Le téléchargement a échoué. Réessayez.");
    }
    await cache.invalidateQueries({ queryKey: key });
    setBusy(false);
  };

  const remove = async (file: DocumentAttachment) => {
    if (!file.id || file.file_path === doc.file_path) return;
    if (!window.confirm(`Retirer « ${file.file_name} » de la fiche ?`)) return;
    setBusy(true);
    setErr("");
    const { error } = await untypedDb.from("document_attachments").delete().eq("id", file.id);
    if (error) setErr("Le fichier n’a pas pu être retiré.");
    else await supabase.storage.from(BUCKET).remove([file.file_path]);
    await cache.invalidateQueries({ queryKey: key });
    setBusy(false);
  };

  return (
    <div className="border-t border-border pt-4">
      <p className="text-sm font-medium">
        Fichiers de la fiche ({attachments.length}/{maxDocumentFiles})
      </p>
      <ul className="mt-3 divide-y divide-border border border-border bg-card text-sm">
        {attachments.map((file) => (
          <li key={file.file_path} className="flex items-center gap-3 p-3">
            <FileText className="size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">{file.file_name}</span>
            {file.file_path === doc.file_path ? (
              <span className="shrink-0 font-mono text-xs text-muted-foreground">Principal</span>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => void remove(file)}
                aria-label={`Retirer ${file.file_name}`}
                className="shrink-0 text-muted-foreground hover:text-destructive disabled:opacity-50"
              >
                <X className="size-4" />
              </button>
            )}
          </li>
        ))}
      </ul>
      {list.isError ? (
        <p className="mt-3 text-xs text-muted-foreground">
          L’ajout de plusieurs fichiers sera disponible après la mise à jour de la base de données.
        </p>
      ) : (
        <label className="mt-3 block text-sm">
          <span>Ajouter des photos ou PDF</span>
          <Input
            type="file"
            multiple
            disabled={busy || full}
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={(e) => void add(e.target)}
            className="mt-2 h-auto bg-card py-3"
          />
        </label>
      )}
      {err && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {err}
        </p>
      )}
    </div>
  );
}
