import { pageHead } from "@/lib/seo";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { LogOut, ShieldCheck } from "lucide-react";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { CollectorForm } from "@/components/CollectorForm";
import { CollectorRequests } from "@/components/CollectorRequests";
import { supabase } from "@/integrations/supabase/client";
import { openingFee } from "@/lib/collector";

export const Route = createFileRoute("/collectionneur")({
  staticData: { sitemap: false },
  head: () => pageHead("/collectionneur", "Espace personnel collectionneur — ICOM UNESCO Cameroun", "Accédez à vos demandes de carte de collectionneur, d’enregistrement d’œuvre et de titre de propriété, ainsi qu’au suivi de vos dossiers privés.", { noindex: true }),
  component: Collectionneur,
});

function Collectionneur() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [signOutError, setSignOutError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => { if (active) setUser(data.user); }).catch(() => { if (active) setUser(null); });
    return () => { active = false; };
  }, []);
  const signOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    setSignOutError("");
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setUser(null);
      await navigate({ to: "/connexion", search: { next: "collectionneur" } });
    } catch {
      setSignOutError("La déconnexion a échoué. Réessayez.");
    } finally {
      setSigningOut(false);
    }
  };
  return <Shell>
    <section className="border-b border-border bg-secondary/40"><div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-5 px-5 py-10 md:py-14"><div><p className="text-xs uppercase tracking-widest text-primary">Démarches patrimoniales</p><h1 className="mt-3 font-display text-4xl md:text-5xl">Espace collectionneur</h1></div>{user && <Button variant="outline" onClick={signOut} disabled={signingOut}><LogOut />{signingOut ? "Déconnexion…" : "Se déconnecter"}</Button>}</div></section>
    <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 lg:grid-cols-[minmax(0,1fr)_260px]">
      <div className="min-w-0">
        {signOutError && <p role="alert" className="mb-5 text-sm text-destructive">{signOutError}</p>}
        {user === undefined ? <p className="text-muted-foreground">Chargement de votre espace…</p> : !user ? <div className="py-5"><h2 className="font-display text-3xl">Vos démarches personnelles</h2><p className="mt-4 text-muted-foreground">Connectez-vous pour demander une carte de collectionneur, enregistrer une œuvre ou déposer une demande de titre de propriété.</p><Button asChild size="lg" className="mt-6"><Link to="/connexion" search={{ next: "collectionneur" }}>Se connecter ou créer un compte</Link></Button></div> : <><CollectorForm key={user.id} userId={user.id} email={user.email ?? ""} /><CollectorRequests userId={user.id} /></>}
      </div>
      <aside className="border-t border-border pt-6 text-sm lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0"><ShieldCheck className="size-6 text-primary" /><h2 className="mt-4 font-display text-2xl">Votre dossier</h2><div className="mt-4 space-y-4 text-muted-foreground"><p>Les pièces jointes sont privées et accessibles à vous et à l’administration. La photo d’identité est demandée uniquement pour une carte de collectionneur.</p><p>Les frais d’ouverture sont fixes : {openingFee.amount} {openingFee.currency}, quelle que soit la démarche. L’examen commence après confirmation du paiement.</p><p className="border-t border-border pt-4">Après examen attentif sous 72 h maximum, si votre dossier est conforme, l’équipe vous enverra dans votre espace client et par e-mail une confirmation et le montant à régler pour finaliser votre demande ou votre enregistrement. Les frais d’ouverture ne garantissent pas l’acceptation du dossier. Le paiement ne vaut pas délivrance d’une carte, preuve de propriété ni expertise d’authenticité.</p></div></aside>
    </div>
  </Shell>;
}