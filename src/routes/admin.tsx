import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shell } from "@/components/Shell";
import { museums, news, artworks, type Certificate } from "@/data/site";
import { loadCertificates, saveCertificates } from "@/lib/store";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [
    { title: "Espace d'administration — ICOM Cameroun" },
    { name: "description", content: "Gestion des certificats, musées, œuvres et actualités." },
    { name: "robots", content: "noindex" },
    { property: "og:title", content: "Administration — ICOM Cameroun" },
    { property: "og:description", content: "Espace réservé à l'équipe ICOM Cameroun." },
  ] }),
  component: Admin,
});

function Admin() {
  const [list, setList] = useState<Certificate[]>([]);
  const [f, setF] = useState({ ref: "", holder: "", object: "" });
  useEffect(() => setList(loadCertificates()), []);
  const update = (l: Certificate[]) => { setList(l); saveCertificates(l); };
  return (
    <Shell>
      <div className="mx-auto max-w-7xl px-5 py-14">
        <p className="text-xs uppercase tracking-[0.3em] text-primary">Administration</p>
        <h1 className="mt-3 font-display text-5xl">Tableau de bord</h1>
        <p className="mt-2 text-sm text-muted-foreground">Mode démonstration : les modifications sont enregistrées sur cet appareil uniquement.</p>
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[["Musées", museums.length], ["Œuvres", artworks.length], ["Actualités", news.length], ["Certificats", list.length]].map(([l, n]) => (
            <div key={l} className="border border-border bg-card p-6"><p className="font-display text-4xl text-primary">{n}</p><p className="text-sm text-muted-foreground">{l}</p></div>
          ))}
        </div>
        <h2 className="mt-14 font-display text-3xl">Certificats</h2>
        <form className="mt-5 grid gap-3 md:grid-cols-4" onSubmit={(e) => { e.preventDefault(); update([{ ...f, ref: f.ref.trim().toUpperCase(), issued: new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }), status: "valide" }, ...list]); setF({ ref: "", holder: "", object: "" }); }}>
          {(["ref", "holder", "object"] as const).map((k) => (
            <input key={k} required value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} placeholder={{ ref: "Référence", holder: "Détenteur", object: "Objet" }[k]} className="border border-input bg-card px-3 py-2" />
          ))}
          <button className="bg-primary px-4 py-2 text-primary-foreground">Émettre</button>
        </form>
        <div className="mt-6 overflow-x-auto border border-border">
          <table className="w-full text-sm">
            <thead className="bg-secondary text-left"><tr>{["Référence", "Détenteur", "Objet", "Émis le", "Statut", ""].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.ref} className="border-t border-border bg-card">
                  <td className="px-4 py-3 font-mono">{c.ref}</td><td className="px-4 py-3">{c.holder}</td><td className="px-4 py-3">{c.object}</td><td className="px-4 py-3">{c.issued}</td>
                  <td className={`px-4 py-3 ${c.status === "valide" ? "text-success" : "text-destructive"}`}>{c.status}</td>
                  <td className="px-4 py-3 text-right"><button className="text-primary" onClick={() => update(list.map((x) => x.ref === c.ref ? { ...x, status: x.status === "valide" ? "révoqué" : "valide" } : x))}>{c.status === "valide" ? "Révoquer" : "Rétablir"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Shell>
  );
}
