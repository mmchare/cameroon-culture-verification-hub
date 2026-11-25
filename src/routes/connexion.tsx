import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PageHero, Shell } from "@/components/Shell";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/connexion")({
  head: () => ({ meta: [
    { title: "Connexion — ICOM Cameroun" },
    { name: "description", content: "Accès réservé à l'équipe ICOM Cameroun." },
    { name: "robots", content: "noindex" },
    { property: "og:title", content: "Connexion — ICOM Cameroun" },
    { property: "og:description", content: "Accès à l'espace d'administration." },
  ] }),
  component: Connexion,
});

function Connexion() {
  const nav = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg("");
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return setMsg("Identifiants incorrects ou adresse non confirmée.");
      nav({ to: "/admin" });
    } else {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/admin" } });
      setMsg(error ? error.message : "Compte créé : confirmez votre adresse via l'e-mail reçu, puis connectez-vous.");
    }
  };
  return (
    <Shell>
      <PageHero eyebrow="Équipe" title={mode === "in" ? "Connexion" : "Créer un compte"} intro="Espace réservé à l'administration du portail." />
      <form onSubmit={submit} className="mx-auto flex max-w-md flex-col gap-4 px-5 py-14">
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Adresse e-mail" className="border border-input bg-card px-4 py-3" />
        <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mot de passe" className="border border-input bg-card px-4 py-3" />
        <button className="bg-primary py-3 text-primary-foreground">{mode === "in" ? "Se connecter" : "Créer le compte"}</button>
        {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
        <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")} className="text-sm text-primary">{mode === "in" ? "Pas de compte ? En créer un" : "Déjà un compte ? Se connecter"}</button>
      </form>
    </Shell>
  );
}
