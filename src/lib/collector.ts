import { z } from "zod";

export const serviceLabels = { card: "Carte de collectionneur", artwork: "Enregistrement d’œuvre", ownership: "Titre de propriété", other: "Autres" } as const;
export const categoryLabels = { sculpture: "Sculpture / masque", painting: "Peinture / dessin", textile: "Textile", ceramic: "Céramique", jewelry: "Bijou / objet de prestige", other: "Autre" } as const;
export const collectorCardTypes = ["A", "B", "C", "D", "Gold", "Classique"] as const;
export const openingFee = { amount: 300, currency: "EUR" } as const;
export const openingFeePaymentUrl = "https://link.saspay.me/eakvyp197hc";
export type ServiceKind = keyof typeof serviceLabels;
export const requestSchema = z.object({
  kind: z.enum(["card", "artwork", "ownership", "other"]),
  collector_card_type: z.enum(["", ...collectorCardTypes]),
  collection_name: z.string().trim().max(200),
  piece_count: z.string().trim().max(7),
  collection_origin: z.string().trim().max(2000),
  estimated_value: z.string().trim().max(14),
  estimated_currency: z.enum(["", "EUR", "USD"]),
  full_name: z.string().trim().min(2, "Indiquez votre nom complet.").max(150),
  email: z.email("Indiquez une adresse e-mail valide.").max(255),
  phone: z.string().trim().min(6, "Indiquez votre téléphone.").max(30).regex(/^[+0-9 ()-]+$/, "Numéro de téléphone invalide."),
  address: z.string().trim().min(5, "Indiquez votre adresse complète.").max(500),
  title: z.string().trim().max(200),
  category: z.enum(["", "sculpture", "painting", "textile", "ceramic", "jewelry", "other"]),
  material: z.string().trim().max(200),
  dimensions: z.string().trim().max(100),
  era: z.string().trim().max(100),
  provenance: z.string().trim().max(2000),
  description: z.string().trim().max(3000),
}).superRefine((data, ctx) => {
  if (data.kind === "card") {
    if (!data.collector_card_type) ctx.addIssue({ code: "custom", path: ["collector_card_type"], message: "Choisissez une catégorie de carte." });
    if (data.collection_name.length < 2) ctx.addIssue({ code: "custom", path: ["collection_name"], message: "Indiquez le nom de votre collection." });
    if (!/^[1-9]\d{0,6}$/.test(data.piece_count)) ctx.addIssue({ code: "custom", path: ["piece_count"], message: "Indiquez un nombre de pièces supérieur à zéro." });
    if (data.collection_origin.length < 2) ctx.addIssue({ code: "custom", path: ["collection_origin"], message: "Indiquez l’origine de votre collection." });
    if (!/^\d{1,11}(?:[.,]\d{1,2})?$/.test(data.estimated_value) || Number(data.estimated_value.replace(",", ".")) <= 0) {
      ctx.addIssue({ code: "custom", path: ["estimated_value"], message: "Indiquez une valeur estimée supérieure à zéro." });
    }
    if (!data.estimated_currency) ctx.addIssue({ code: "custom", path: ["estimated_currency"], message: "Choisissez la devise de la valeur estimée." });
    return;
  }
  if (data.kind === "other") {
    if (data.title.length < 2) ctx.addIssue({ code: "custom", path: ["title"], message: "Indiquez le besoin que vous souhaitez faire traiter." });
    if (data.description.length < 10) ctx.addIssue({ code: "custom", path: ["description"], message: "Décrivez votre besoin en quelques phrases." });
    return;
  }
  for (const [key, min] of [["title", 2], ["material", 2], ["dimensions", 1], ["era", 1], ["provenance", 10], ["description", 10]] as const) {
    if (data[key].length < min) ctx.addIssue({ code: "custom", path: [key], message: "Complétez les informations de l’œuvre et sa provenance." });
  }
  if (!data.category) ctx.addIssue({ code: "custom", path: ["category"], message: "Choisissez la catégorie de l’œuvre." });
});
export type RequestForm = z.infer<typeof requestSchema>;
export const emptyRequest: RequestForm = { kind: "card", collector_card_type: "", collection_name: "", piece_count: "", collection_origin: "", estimated_value: "", estimated_currency: "", full_name: "", email: "", phone: "", address: "", title: "", category: "", material: "", dimensions: "", era: "", provenance: "", description: "" };

export const basePrices: Record<Exclude<ServiceKind, "other">, number> = { card: 50, artwork: 75, ownership: 150 };
export const categorySurcharge: Record<keyof typeof categoryLabels, number> = { sculpture: 25, painting: 25, textile: 15, ceramic: 15, jewelry: 40, other: 0 };
/** Frais de dossier indicatifs en USD, sans lien avec la valeur marchande de l'œuvre. */
export function estimatePrice(kind: Exclude<ServiceKind, "other">, category: RequestForm["category"]): number {
  return basePrices[kind] + (kind !== "card" && category ? categorySurcharge[category] : 0);
}
export const formatUsd = (n: number) => `${n} USD`;

export const paymentConfig = { sellerCountry: "CM", provider: "cinetpay", mode: "sandbox" } as const;

/** La simulation n'envoie aucune demande à un opérateur ni à CinetPay. */
export function testMobileMoneyError(phone: string): string | null {
  const normalized = phone.replace(/[\s()-]/g, "").replace(/^\+?237/, "");
  return normalized === "690000000" ? null : "En mode test, utilisez uniquement le numéro fictif +237 690 000 000.";
}

/** Seul ce numéro fictif de carte est accepté ; aucune carte n'est transmise. */
export function testCardError(card: { name: string; number: string; exp: string; cvc: string }, now = new Date()): string | null {
  if (card.name.trim().length < 2) return "Indiquez le nom figurant sur la carte.";
  if (card.number.replace(/\s/g, "") !== "4242424242424242") return "En mode test, seule la carte 4242 4242 4242 4242 est acceptée.";
  const m = /^(\d{2})\/(\d{2})$/.exec(card.exp.trim());
  const month = m ? Number(m[1]) : 0;
  if (!m || month < 1 || month > 12 || new Date(2000 + Number(m[2]), month, 1) <= now) return "Indiquez une date d’expiration future (MM/AA).";
  if (!/^\d{3,4}$/.test(card.cvc)) return "Le code de sécurité doit contenir 3 ou 4 chiffres.";
  return null;
}

export function attachmentError(file: { size: number; type: string } | null, role: "image" | "document", required: boolean): string | null {
  if (!file) return required ? (role === "image" ? "Ajoutez une photo de l’œuvre." : "Ajoutez un justificatif de propriété.") : null;
  const allowed = role === "image" ? ["image/jpeg", "image/png", "image/webp"] : ["application/pdf", "image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) return "Format non accepté : utilisez JPG, PNG, WebP ou PDF pour un justificatif.";
  if (file.size === 0 || file.size > 10 * 1024 * 1024) return "Chaque fichier doit contenir des données et ne pas dépasser 10 Mo.";
  return null;
}