import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shell } from "@/components/Shell";
import { museums, news, artworks } from "@/data/site";
import { supabase } from "@/integrations/supabase/client";
import { CollectorRequests } from "@/components/CollectorRequests";
import { AdminDocuments } from "@/components/AdminDocuments";

type Cert = { ref: string; holder: string; object: string; issued: string; status: string };

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({ meta: [
    { title: "Espace d'administration — ICOM Cameroun" },
    { name: "description", content: "Gestion des certificats, musées, œuvres et actualités." },
    { name: "robots", content: "noindex" },
    { property: "og:title", content: "Administration — ICOM Cameroun" },
    { property: "og:description", content: "Espace réservé à l'équipe ICOM Cameroun." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Admin,
});

function Admin() {
  const [state, setState] = useState<"loading" | "out" | "denied" | "ok">("loading");
  const [list, setList] = useState<Cert[]>([]);
  const [f, setF] = useState({ ref: "", holder: "", object: "" });
  const [err, setErr] = useState("");
  const [uid, setUid] = useState("");

  const load = async () => {
    const { data } = await supabase.from("certificates").select("ref,holder,object,issued,status").order("created_at", { ascending: false });
    setList(data ?? []);
  };
  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return setState("out");
      const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      if (!isAdmin) return setState("denied");
      setUid(user.id); setState("ok"); load();
    })();
  }, []);

  if (state !== "ok") return (
    <Shell><div className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="font-display text-4xl">Administration</h1>
      <p className="mt-4 text-muted-foreground">{state === "loading" ? "Chargement…" : state === "out" ? "Connectez-vous pour accéder à cet espace." : "Votre compte n'a pas les droits d'administration."}</p>
      {state === "out" && <Link to="/connexion" search={{ next: "admin" }} className="mt-6 inline-block bg-primary px-6 py-3 text-primary-foreground">Se connecter</Link>}
    </div></Shell>
  );

  const add = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    const { error } = await supabase.from("certificates").insert({ ...f, ref: f.ref.trim().toUpperCase() });
    if (error) return setErr(error.code === "23505" ? "Cette référence existe déjà." : error.message);
    setF({ ref: "", holder: "", object: "" }); load();
  };
  const toggle = async (c: Cert) => {
    await supabase.from("certificates").update({ status: c.status === "valide" ? "révoqué" : "valide" }).eq("ref", c.ref); load();
  };

  return (
    <Shell>
      <div className="mx-auto max-w-7xl px-5 py-14">
        <div className="flex items-end justify-between">
          <div><p className="text-xs uppercase tracking-[0.3em] text-primary">Administration</p><h1 className="mt-3 font-display text-5xl">Tableau de bord</h1></div>
          <button onClick={async () => { await supabase.auth.signOut(); setState("out"); }} className="text-sm text-primary">Se déconnecter</button>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {([["Musées", museums.length], ["Œuvres", artworks.length], ["Actualités", news.length], ["Certificats", list.length]] as const).map(([l, n]) => (
            <div key={l} className="border border-border bg-card p-6"><p className="font-display text-4xl text-primary">{n}</p><p className="text-sm text-muted-foreground">{l}</p></div>
          ))}
        </div>
        <AdminDocuments userId={uid} />
        <CollectorRequests admin />
        <h2 className="mt-14 font-display text-3xl">Certificats</h2>
        <form className="mt-5 grid gap-3 md:grid-cols-4" onSubmit={add}>
          {(["ref", "holder", "object"] as const).map((k) => (
            <input key={k} required value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} placeholder={{ ref: "Référence", holder: "Détenteur", object: "Objet" }[k]} className="border border-input bg-card px-3 py-2" />
          ))}
          <button className="bg-primary px-4 py-2 text-primary-foreground">Émettre</button>
        </form>
        {err && <p className="mt-2 text-sm text-destructive">{err}</p>}
        <div className="mt-6 overflow-x-auto border border-border">
          <table className="w-full text-sm">
            <thead className="bg-secondary text-left"><tr>{["Référence", "Détenteur", "Objet", "Émis le", "Statut", ""].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.ref} className="border-t border-border bg-card">
                  <td className="px-4 py-3 font-mono">{c.ref}</td><td className="px-4 py-3">{c.holder}</td><td className="px-4 py-3">{c.object}</td>
                  <td className="px-4 py-3">{new Date(c.issued).toLocaleDateString("fr-FR")}</td>
                  <td className={`px-4 py-3 ${c.status === "valide" ? "text-success" : "text-destructive"}`}>{c.status}</td>
                  <td className="px-4 py-3 text-right"><button className="text-primary" onClick={() => toggle(c)}>{c.status === "valide" ? "Révoquer" : "Rétablir"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Shell>
  );
}
