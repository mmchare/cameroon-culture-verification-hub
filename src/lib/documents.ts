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
/** Les références documentaires se saisissent sans tenir compte des espaces ni de la casse. */
export const normalizeRef = (ref: string) => ref.trim().toUpperCase();
