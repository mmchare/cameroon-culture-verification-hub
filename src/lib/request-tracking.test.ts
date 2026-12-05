import { describe, expect, it } from "vitest";
import { responseDeadline, matchesMessageSearch } from "./request-tracking";
import { replySchema } from "./contact";

describe("Suivi sans e-mail", () => {
  it("fixe l’échéance à 72 heures après le dépôt", () => {
    expect(responseDeadline("2026-12-05T10:41:00Z").toISOString()).toBe("2026-12-08T10:41:00.000Z");
  });
  it("autorise une réponse sans paiement et seulement un lien HTTPS si nécessaire", () => {
    expect(replySchema.safeParse({ body: "Dossier reçu", payment_url: "" }).success).toBe(true);
    expect(replySchema.safeParse({ body: "Dossier reçu", payment_url: "https://example.org/payment/123" }).success).toBe(true);
    expect(replySchema.safeParse({ body: "Dossier reçu", payment_url: "http://example.org/payment/123" }).success).toBe(false);
    expect(replySchema.safeParse({ body: "Dossier reçu", payment_url: "javascript:alert(1)" }).success).toBe(false);
  });
  it("retrouve les dossiers par nom, référence et mots accentués", () => {
    expect(matchesMessageSearch("ceramique", ["Céramique familiale", "Marie Ndi"])).toBe(true);
    expect(matchesMessageSearch("ABC-123", ["abc-123", "Marie Ndi"])).toBe(true);
    expect(matchesMessageSearch("inconnu", ["abc-123", "Marie Ndi"])).toBe(false);
  });
});