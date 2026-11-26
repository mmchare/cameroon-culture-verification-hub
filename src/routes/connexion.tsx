import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PageHero, Shell } from "@/components/Shell";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/connexion")({
  validateSearch: (search: Record<string, unknown>): { next: "collectionneur" | "admin" } => ({ next: search["next"] === "collectionneur" ? "collectionneur" : "admin" }),
  head: () => ({ meta: [
    { title: "Connexion — ICOM Cameroun" },
    { name: "description", content: "Accès réservé à l'équipe ICOM Cameroun." },
    { name: "robots", content: "noindex" },
    { property: "og:title", content: "Connexion — ICOM Cameroun" },
    { property: "og:description", content: "Accès à l'espace d'administration." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Connexion,
});

function Connexion() {
  const nav = useNavigate();
  const { next } = Route.useSearch();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg("");
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return setMsg("Identifiants incorrects ou adresse non confirmée.");
      nav({ to: next === "collectionneur" ? "/collectionneur" : "/admin" });
    } else {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/connexion?next=" + next } });
      setMsg(error ? error.message : "Compte créé : confirmez votre adresse via l'e-mail reçu, puis connectez-vous.");
    }
  };
  return (
    <Shell>
      <PageHero eyebrow={next === "collectionneur" ? "Collectionneurs" : "Équipe"} title={mode === "in" ? "Connexion" : "Créer un compte"} intro={next === "collectionneur" ? "Accédez à vos démarches et au suivi de vos dossiers." : "Accès à l’administration du portail."} />
      <form onSubmit={submit} className="mx-auto flex max-w-md flex-col gap-4 px-5 py-14">
        <input type="email" required maxLength={255} aria-label="Adresse e-mail" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Adresse e-mail" className="border border-input bg-card px-4 py-3" />
        <input type="password" required minLength={8} maxLength={128} aria-label="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mot de passe" className="border border-input bg-card px-4 py-3" />
        <Button type="submit" size="lg">{mode === "in" ? "Se connecter" : "Créer le compte"}</Button>
        {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
        <Button variant="link" type="button" onClick={() => setMode(mode === "in" ? "up" : "in")}>{mode === "in" ? "Pas de compte ? En créer un" : "Déjà un compte ? Se connecter"}</Button>
      </form>
    </Shell>
  );
}
