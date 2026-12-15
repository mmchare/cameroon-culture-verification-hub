import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, MessageCircle, Send } from "lucide-react";
import { PageHero, Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { contactEmail, contactSchema, type ContactForm, whatsappPhone, whatsappUrl, yaoundeRegionalOfficeAddress } from "@/lib/contact";

export const Route = createFileRoute("/contact")({
  staticData: { sitemap: true },
  head: () => pageHead("/contact", "Contacter ICOM UNESCO Cameroun — musées et patrimoine", "Écrivez à ICOM UNESCO Cameroun pour une question sur les musées, le patrimoine camerounais, la vérification de documents ou les démarches des collectionneurs.", { type: "ContactPage" }),
  component: Contact,
});

const empty: ContactForm = { full_name: "", email: "", subject: "", message: "" };

function Contact() {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Vérifiez le formulaire.");
    setBusy(true); setError("");
    try {
      const { error: insertError } = await supabase.from("contact_messages").insert(parsed.data);
      if (insertError) throw insertError;
      setSent(true); setForm(empty);
    } catch { setError("Le message n’a pas pu être enregistré. Vos informations sont conservées ; réessayez."); }
    finally { setBusy(false); }
  };
  return <Shell>
    <PageHero eyebrow="Contact" title="Écrivez-nous" intro="Une question sur un musée, une œuvre, une vérification ou une démarche ? Adressez votre message à ICOM UNESCO Cameroun." />
    <div className="mx-auto max-w-3xl px-5 py-14">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-5 border border-border bg-card p-6">
        <div><h2 className="font-display text-2xl">Besoin d’aide rapidement ?</h2><p className="mt-2 text-sm text-muted-foreground">Contactez-nous sur WhatsApp au {whatsappPhone}.</p></div>
        <Button asChild size="lg"><a href={whatsappUrl} target="_blank" rel="noopener noreferrer"><MessageCircle />Écrire sur WhatsApp</a></Button>
      </div>
      <address className="mb-10 border-l-2 border-primary pl-5 text-sm not-italic leading-relaxed"><span className="font-medium">Adresse</span><br />{yaoundeRegionalOfficeAddress}</address>
      <p className="mb-10 text-sm text-muted-foreground">Pour toute question ou tout problème, écrivez à <a className="font-medium text-primary hover:underline" href={`mailto:${contactEmail}`}>{contactEmail}</a>.</p>
      {sent ? <div role="status"><Check className="size-10 text-success" /><h2 className="mt-4 font-display text-4xl">Message enregistré</h2><p className="mt-3 text-muted-foreground">Merci. Votre message est disponible pour l’équipe ICOM UNESCO Cameroun. Aucun e-mail automatique n’a été envoyé.</p><Button variant="outline" className="mt-6" onClick={() => setSent(false)}>Écrire un autre message</Button></div> :
      <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
        {([["full_name", "Nom complet", "text", 150], ["email", "Adresse e-mail", "email", 255]] as const).map(([k, label, type, max]) => <label key={k} className="space-y-2 text-sm"><span>{label} *</span><Input required type={type} maxLength={max} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="h-11 bg-card" /></label>)}
        <label className="space-y-2 text-sm sm:col-span-2"><span>Sujet *</span><Input required maxLength={200} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="h-11 bg-card" /></label>
        <label className="space-y-2 text-sm sm:col-span-2"><span>Message *</span><Textarea required minLength={10} maxLength={5000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="min-h-40 bg-card" /></label>
        {error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{error}</p>}
        <div className="sm:col-span-2"><Button type="submit" size="lg" disabled={busy}>{busy ? "Envoi…" : "Envoyer le message"}<Send /></Button></div>
      </form>}
    </div>
  </Shell>;
}
