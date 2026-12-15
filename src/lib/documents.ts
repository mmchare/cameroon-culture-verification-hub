import { z } from "zod";

export const documentNotesSchema = z.string().trim().max(6000, "Les informations complémentaires ne doivent pas dépasser 6 000 caractères.");
export const publishSchema = z.object({
  title: z.string().trim().min(2, "Indiquez un titre.").max(200),
  description: z.string().trim().min(20, "La description doit contenir au moins 20 caractères.").max(10000),
});
export const documentTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"] as const;
export function documentFileError(file: { size: number; type: string } | null): string | null {
  if (!file) return "Ajoutez une photo ou un document PDF.";
  if (!(documentTypes as readonly string[]).includes(file.type)) return "Format non accepté : utilisez JPG, PNG, WebP ou PDF.";
  if (file.size === 0 || file.size > 10 * 1024 * 1024) return "Le fichier doit contenir des données et ne pas dépasser 10 Mo.";
  return null;
}
export const maxDocumentFiles = 20;
export type DocumentAttachment = { id?: string; file_path: string; file_name: string; mime_type: string; position: number };
/** Valide un lot de fichiers : au moins un, vingt au plus, chacun conforme aux règles d'un fichier. */
export function documentFilesError(files: { size: number; type: string }[]): string | null {
  if (files.length === 0) return "Ajoutez au moins une photo ou un document PDF.";
  if (files.length > maxDocumentFiles) return `Vous pouvez joindre ${maxDocumentFiles} fichiers au maximum par fiche.`;
  for (const file of files) { const problem = documentFileError(file); if (problem) return problem; }
  return null;
}
/** Ajoute de nouveaux fichiers à la sélection en cours, sans doublon (même nom, taille et date). */
export function mergeFiles<T extends { name: string; size: number; lastModified: number }>(current: T[], added: T[]): T[] {
  const id = (f: T) => `${f.name}:${f.size}:${f.lastModified}`;
  const seen = new Set(current.map(id));
  return [...current, ...added.filter((f) => !seen.has(id(f)) && seen.add(id(f)))];
}
/**
 * Liste ordonnée des pièces d'une fiche. Le fichier principal de la fiche sert de repli tant que la
 * liste des pièces est vide (fiches créées avant l'ajout de plusieurs fichiers).
 */
export function attachmentsOf(doc: { file_path: string; file_name?: string | undefined; mime_type: string; attachments?: DocumentAttachment[] | null | undefined }): DocumentAttachment[] {
  const list = [...(doc.attachments ?? [])].sort((a, b) => a.position - b.position);
  if (list.length > 0) return list;
  return [{ file_path: doc.file_path, file_name: doc.file_name ?? "Document", mime_type: doc.mime_type, position: 1 }];
}
/** Les références documentaires se saisissent sans tenir compte des espaces ni de la casse. */
export const normalizeRef = (ref: string) => ref.trim().toUpperCase();
