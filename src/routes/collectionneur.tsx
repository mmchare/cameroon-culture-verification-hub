import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { ShieldCheck } from "lucide-react";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { CollectorForm } from "@/components/CollectorForm";
import { CollectorRequests } from "@/components/CollectorRequests";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/collectionneur")({
  head: () => ({ meta: [
    { title: "Espace collectionneur — ICOM UNESCO Cameroun" },
    { name: "description", content: "Demandez une carte de collectionneur, déposez une œuvre ou un dossier de titre de propriété et suivez vos démarches." },
    { property: "og:title", content: "Espace collectionneur — ICOM UNESCO Cameroun" },
    { property: "og:description", content: "Cartes de collectionneur, enregistrement d’œuvres et demandes de titre de propriété." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Collectionneur,
});

function Collectionneur() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => { if (active) setUser(data.user); }).catch(() => { if (active) setUser(null); });
    return () => { active = false; };
  }, []);
  return <Shell>
    <section className="border-b border-border bg-secondary/40"><div className="mx-auto max-w-7xl px-5 py-10 md:py-14"><p className="text-xs uppercase tracking-widest text-primary">Démarches patrimoniales</p><h1 className="mt-3 font-display text-4xl md:text-5xl">Espace collectionneur</h1></div></section>
    <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 lg:grid-cols-[minmax(0,1fr)_260px]">
      <div className="min-w-0">
        {user === undefined ? <p className="text-muted-foreground">Chargement de votre espace…</p> : !user ? <div className="py-5"><h2 className="font-display text-3xl">Vos démarches personnelles</h2><p className="mt-4 text-muted-foreground">Connectez-vous pour demander une carte de collectionneur, enregistrer une œuvre ou déposer une demande de titre de propriété.</p><Button asChild size="lg" className="mt-6"><Link to="/connexion" search={{ next: "collectionneur" }}>Se connecter ou créer un compte</Link></Button></div> : <><CollectorForm key={user.id} userId={user.id} email={user.email ?? ""} /><CollectorRequests userId={user.id} /></>}
      </div>
      <aside className="border-t border-border pt-6 text-sm lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0"><ShieldCheck className="size-6 text-primary" /><h2 className="mt-4 font-display text-2xl">Votre dossier</h2><div className="mt-4 space-y-4 text-muted-foreground"><p>Les pièces jointes sont privées et accessibles à vous et à l’administration.</p><p>Les documents officiels restent soumis à l’examen du dossier. Le paiement ne vaut pas preuve de propriété ni expertise d’authenticité.</p><p className="border-t border-border pt-4">Paiement de test uniquement : MTN MoMo, Orange Money ou carte fictive. Aucun débit ni demande de code secret.</p></div></aside>
    </div>
  </Shell>;
}