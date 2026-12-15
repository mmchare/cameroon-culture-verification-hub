import { z } from "zod";

export const whatsappPhone = "+237 689 548 096";
export const whatsappUrl = `https://wa.me/${whatsappPhone.replace(/\D/g, "")}?text=${encodeURIComponent("Bonjour, j’ai besoin d’informations sur vos services.")}`;
export const yaoundeRegionalOfficeAddress = "Bureau régional de Yaoundé : situé à Bastos, rue 1794, BP 12909, Yaoundé.";
export const contactEmail = "contact@unescoicomcameroun.org";

export const contactSchema = z.object({
  full_name: z.string().trim().min(2, "Indiquez votre nom.").max(150),
  email: z.email("Indiquez une adresse e-mail valide.").max(255),
  subject: z.string().trim().min(2, "Indiquez un sujet.").max(200),
  message: z.string().trim().min(10, "Votre message doit contenir au moins 10 caractères.").max(5000),
});
export type ContactForm = z.infer<typeof contactSchema>;

export const replySchema = z.object({
  body: z.string().trim().min(2, "Écrivez une réponse.").max(5000),
  payment_url: z.union([z.literal(""), z.url({ protocol: /^https$/, error: "Le lien de paiement doit commencer par https://." })]),
});
