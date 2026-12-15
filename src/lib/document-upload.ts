import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

// La table document_attachments n'apparaît dans les types générés qu'après leur régénération.
export const untypedDb = supabase as unknown as SupabaseClient;

export const BUCKET = "admin-documents";
const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

export type UploadedFile = { path: string; name: string; type: string };

/** Envoie les fichiers dans le bucket privé ; en cas d'échec, retire ceux déjà envoyés. */
export async function uploadDocumentFiles(userId: string, files: File[]): Promise<UploadedFile[]> {
  const uploaded: UploadedFile[] = [];
  for (const file of files) {
    const path = `${userId}/${crypto.randomUUID()}.${extensions[file.type] ?? "bin"}`;
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, { contentType: file.type, upsert: false });
    if (error) {
      if (uploaded.length) await supabase.storage.from(BUCKET).remove(uploaded.map((u) => u.path));
      throw new Error("Le téléchargement a échoué. Réessayez.");
    }
    uploaded.push({ path, name: file.name.slice(0, 200), type: file.type });
  }
  return uploaded;
}

export const attachmentRows = (documentId: string, files: UploadedFile[], start = 1) =>
  files.map((file, index) => ({
    document_id: documentId,
    file_path: file.path,
    file_name: file.name,
    mime_type: file.type,
    position: start + index,
  }));
