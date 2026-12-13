import { describe, expect, it } from "vitest";
import { attachmentError, emptyRequest, estimatePrice, paymentConfig, requestSchema, testCardError, testMobileMoneyError } from "./collector";

const contact = { ...emptyRequest, full_name: "Marie Ndi", email: "marie@example.org", phone: "+237 690 123 456", address: "Quartier Bastos, Yaoundé" };
describe("Demandes collectionneurs", () => {
  it("utilise le Cameroun et ne permet pas un encaissement réel", () => {
    expect(paymentConfig.sellerCountry).toBe("CM");
    expect(paymentConfig.mode).toBe("sandbox");
  });
  it("accepte seulement un numéro fictif en simulation Mobile Money", () => {
    expect(testMobileMoneyError("+237 690 000 000")).toBeNull();
    expect(testMobileMoneyError("690000000")).toBeNull();
    expect(testMobileMoneyError("+237 690 123 456")).not.toBeNull();
    expect(testMobileMoneyError("")).not.toBeNull();
  });
  it("n'accepte que la carte de test en mode test", () => {
    const now = new Date(2026, 10, 28);
    expect(testCardError({ name: "Marie Ndi", number: "4242 4242 4242 4242", exp: "12/28", cvc: "123" }, now)).toBeNull();
    expect(testCardError({ name: "Marie Ndi", number: "4000 0000 0000 0002", exp: "12/28", cvc: "123" }, now)).not.toBeNull();
    expect(testCardError({ name: "Marie Ndi", number: "4242424242424242", exp: "01/25", cvc: "123" }, now)).not.toBeNull();
  });
  it("calcule les frais indicatifs en USD", () => {
    expect(estimatePrice("card", "")).toBe(50);
    expect(estimatePrice("artwork", "sculpture")).toBe(100);
    expect(estimatePrice("ownership", "jewelry")).toBe(190);
  });
  it("valide une demande de carte avec la collection et sa photo", () => {
    const card = { ...contact, collector_card_type: "Gold", collection_name: "Collection familiale", piece_count: "12", collection_origin: "Transmise par mes parents.", estimated_value: "2500.50", estimated_currency: "EUR" };
    expect(requestSchema.safeParse(card).success).toBe(true);
    expect(requestSchema.safeParse({ ...card, collector_card_type: "Platinum" }).success).toBe(false);
    expect(requestSchema.safeParse({ ...card, piece_count: "0" }).success).toBe(false);
  });
  it("permet de décrire un besoin personnalisé", () => {
    expect(requestSchema.safeParse({ ...contact, kind: "other", title: "Enregistrer une collection", description: "Je souhaite obtenir un inventaire pour plusieurs objets anciens." }).success).toBe(true);
    expect(requestSchema.safeParse({ ...contact, kind: "other" }).success).toBe(false);
  });
  it("exige les caractéristiques de l’œuvre pour son enregistrement", () => {
    expect(requestSchema.safeParse({ ...contact, kind: "artwork" }).success).toBe(false);
    expect(requestSchema.safeParse({ ...contact, kind: "artwork", title: "Masque familial", category: "sculpture", material: "Bois", dimensions: "35 × 20 × 15 cm", era: "XXe siècle", provenance: "Transmis par ma famille en 2020.", description: "Masque sculpté avec une patine ancienne." }).success).toBe(true);
  });
  it("exige une photographie pour une œuvre", () => {
    expect(attachmentError(null, "image", true)).not.toBeNull();
    expect(attachmentError({ size: 1500, type: "image/jpeg" }, "image", true)).toBeNull();
  });
  it("exige un justificatif pour une demande de titre de propriété", () => {
    expect(attachmentError(null, "document", true)).not.toBeNull();
    expect(attachmentError({ size: 1500, type: "application/pdf" }, "document", true)).toBeNull();
  });
  it("refuse les fichiers exécutables et les pièces trop volumineuses", () => {
    expect(attachmentError({ size: 100, type: "text/html" }, "document", true)).not.toBeNull();
    expect(attachmentError({ size: 10 * 1024 * 1024 + 1, type: "image/jpeg" }, "image", true)).not.toBeNull();
  });
});