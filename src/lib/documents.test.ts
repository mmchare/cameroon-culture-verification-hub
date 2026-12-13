import { describe, expect, it } from "vitest";
import { documentFileError, normalizeRef, publishSchema } from "./documents";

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
});
