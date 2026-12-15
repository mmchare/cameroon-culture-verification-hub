import { describe, expect, it } from "vitest";
import { attachmentsOf, mergeFiles, documentFileError, documentFilesError, maxDocumentFiles, normalizeRef, publishSchema } from "./documents";

describe("Fiches documentaires", () => {
  it("accepte une photo ou un PDF de 10 Mo maximum", () => {
    expect(documentFileError({ size: 2000, type: "application/pdf" })).toBeNull();
    expect(documentFileError({ size: 2000, type: "image/webp" })).toBeNull();
    expect(documentFileError({ size: 2000, type: "text/html" })).not.toBeNull();
    expect(documentFileError({ size: 10 * 1024 * 1024 + 1, type: "image/png" })).not.toBeNull();
    expect(documentFileError(null)).not.toBeNull();
  });
  it("exige un titre et une description avant publication", () => {
    expect(publishSchema.safeParse({ title: "Masque", description: "" }).success).toBe(false);
    expect(publishSchema.safeParse({ title: "Masque bamiléké", description: "Masque en bois sculpté, patine sombre." }).success).toBe(true);
  });
  it("retrouve un identifiant saisi en minuscules ou avec des espaces", () => {
    expect(normalizeRef("  icom-doc-ab12 ")).toBe("ICOM-DOC-AB12");
    expect(normalizeRef(" unesco-icom-cm-2026-00128 ")).toBe("UNESCO-ICOM-CM-2026-00128");
  });
  it("accepte plusieurs fichiers valides, jusqu'à la limite", () => {
    const ok = { size: 2000, type: "image/png" };
    expect(documentFilesError([])).not.toBeNull();
    expect(documentFilesError([ok, { size: 5000, type: "application/pdf" }])).toBeNull();
    expect(documentFilesError(Array.from({ length: maxDocumentFiles }, () => ok))).toBeNull();
    expect(documentFilesError(Array.from({ length: maxDocumentFiles + 1 }, () => ok))).not.toBeNull();
  });
  it("refuse le lot entier si un seul fichier est invalide", () => {
    const ok = { size: 2000, type: "image/png" };
    expect(documentFilesError([ok, { size: 2000, type: "text/html" }])).not.toBeNull();
    expect(documentFilesError([ok, { size: 0, type: "image/png" }])).not.toBeNull();
  });
  it("liste les pièces dans l'ordre, avec le fichier principal en repli", () => {
    const base = { file_path: "u/principal.png", file_name: "principal.png", mime_type: "image/png" };
    expect(attachmentsOf(base)).toEqual([{ ...base, position: 1 }]);
    expect(attachmentsOf({ ...base, attachments: [] })).toHaveLength(1);
    const files = attachmentsOf({ ...base, attachments: [
      { file_path: "u/b.pdf", file_name: "b.pdf", mime_type: "application/pdf", position: 2 },
      { file_path: "u/principal.png", file_name: "principal.png", mime_type: "image/png", position: 1 },
    ] });
    expect(files.map((f) => f.position)).toEqual([1, 2]);
    expect(files[1]?.file_name).toBe("b.pdf");
  });
  it("ajoute les nouveaux fichiers à la sélection au lieu de la remplacer", () => {
    const a = { name: "a.png", size: 10, lastModified: 1 };
    const b = { name: "b.pdf", size: 20, lastModified: 2 };
    expect(mergeFiles([a], [b])).toEqual([a, b]);
    expect(mergeFiles([a, b], [{ ...a }, { name: "c.png", size: 5, lastModified: 3 }]).map((f) => f.name)).toEqual(["a.png", "b.pdf", "c.png"]);
    expect(mergeFiles([], [a, { ...a }])).toHaveLength(1);
  });
});
