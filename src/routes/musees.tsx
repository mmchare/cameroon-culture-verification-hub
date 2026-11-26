import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { MapPin, Search } from "lucide-react";
import { PageHero, Shell } from "@/components/Shell";
import { museums } from "@/data/site";

export const Route = createFileRoute("/musees")({
  head: () => ({ meta: [
    { title: "Annuaire des musées du Cameroun — ICOM Cameroun" },
    { name: "description", content: "L'annuaire complet des musées camerounais, par région et par type." },
    { property: "og:title", content: "Annuaire des musées du Cameroun" },
    { property: "og:description", content: "Trouvez un musée par région, ville ou type de collection." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Musees,
});

function Musees() {
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("Toutes");
  const regions = ["Toutes", ...Array.from(new Set(museums.map((m) => m.region))).sort()];
  const list = useMemo(() => museums.filter((m) =>
    (region === "Toutes" || m.region === region) &&
    (m.name + m.city + m.type).toLowerCase().includes(q.toLowerCase())), [q, region]);
  return (
    <Shell>
      <PageHero eyebrow="Annuaire" title="Les musées du Cameroun" intro="Des palais royaux des Grassfields aux musées régionaux du Nord, découvrez les institutions qui gardent la mémoire du pays." />
      <div className="mx-auto max-w-7xl px-5 py-12">
        <div className="flex flex-col gap-4 md:flex-row">
          <label className="flex flex-1 items-center gap-3 border-b border-foreground/30 py-2"><Search className="h-4 w-4 text-muted-foreground" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un musée, une ville…" className="w-full bg-transparent outline-none" /></label>
          <div className="flex flex-wrap gap-2">
            {regions.map((r) => <button key={r} onClick={() => setRegion(r)} className={`rounded-full px-4 py-1.5 text-sm border ${r === region ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary"}`}>{r}</button>)}
          </div>
        </div>
        <p className="mt-6 text-sm text-muted-foreground">{list.length} musée(s)</p>
        <div className="mt-6 grid gap-px overflow-hidden border border-border bg-border md:grid-cols-2 lg:grid-cols-3">
          {list.map((m) => (
            <article key={m.name} className="bg-card p-7 transition hover:bg-secondary/50">
              <p className="text-xs uppercase tracking-widest text-primary">{m.type}</p>
              <h3 className="mt-2 font-display text-2xl">{m.name}</h3>
              <p className="mt-2 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{m.city} · {m.region}</p>
              <p className="mt-4 text-sm leading-relaxed">{m.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </Shell>
  );
}
