import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { documentNotesSchema } from "@/lib/documents";
import { describeWithMistral } from "@/lib/mistral.server";

/** Génère un brouillon de description ; l'administrateur relit et publie ensuite lui-même. */
export const generateDocumentDescription = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string; notes: string }) => z.object({ id: z.uuid(), notes: documentNotesSchema }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("Accès réservé aux administrateurs.");
    const key = process.env["MISTRAL_API_KEY"];
    if (!key) return { error: "La clé Mistral AI n’est pas encore configurée." };
    const { data: doc } = await context.supabase.from("document_records").select("id,file_path,mime_type").eq("id", data.id).maybeSingle();
    if (!doc) throw new Error("Fiche introuvable.");
    const { data: file, error } = await context.supabase.storage.from("admin-documents").download(doc.file_path);
    if (error || !file) throw new Error("Le fichier original n’a pas pu être lu.");
    try {
      const result = await describeWithMistral({ bytes: await file.arrayBuffer(), mimeType: doc.mime_type, notes: data.notes }, key);
      const { error: saveError } = await context.supabase.from("document_records").update({ description: result.description, admin_notes: data.notes, ...(result.title ? { title: result.title } : {}) }).eq("id", doc.id);
      if (saveError) throw new Error("La description n’a pas pu être enregistrée.");
      return { error: "", ...result };
    } catch (e) { return { error: e instanceof Error ? e.message : "L’analyse a échoué." }; }
  });
