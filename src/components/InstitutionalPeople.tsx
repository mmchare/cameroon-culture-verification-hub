import { useState } from "react";
import { ExternalLink, Search, Landmark, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { institutionalGroups, institutionalPeople, type InstitutionalGroup } from "@/data/institutional-people";

export function InstitutionalPeople() {
  const [group, setGroup] = useState("all");
  const [search, setSearch] = useState("");
  const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fr");
  const people = institutionalPeople.filter((person) => (group === "all" || person.group === group) && normalize(`${person.name} ${person.role} ${person.institution} ${person.email ?? ""}`).includes(normalize(search.trim())));
  return <section id="responsables" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-14 md:py-20">
    <p className="text-xs uppercase tracking-widest text-primary">Cameroun & coopération internationale</p>
    <h2 className="mt-3 font-display text-4xl">Responsables institutionnels</h2>
    <p className="mt-5 max-w-3xl leading-relaxed text-muted-foreground">Des personnalités des musées et du patrimoine identifiées dans les publications officielles de l’ICOM et de l’UNESCO. Cette sélection inclut le conseil annoncé pour le mandat 2025–2028.</p>
    <div className="mt-6 border-l-2 border-primary pl-5 text-sm leading-relaxed"><p className="font-medium">Un annuaire de référence, distinct de l’équipe du portail</p><p className="mt-2 max-w-4xl text-muted-foreground">Les personnes citées ne sont pas présentées comme membres de notre équipe, partenaires, cautions ou représentants de ce site. Leur présence ne constitue aucune affiliation ni approbation de l’ICOM ou de l’UNESCO. Les fonctions sont celles indiquées par les sources, avec leur contexte de date.</p></div>
    <div className="mt-8 flex flex-wrap gap-3"><label className="relative min-w-0 flex-1 basis-64"><Search className="absolute left-3 top-3 size-4 text-muted-foreground" /><Input aria-label="Rechercher un responsable" placeholder="Nom, institution ou fonction…" value={search} onChange={(e) => setSearch(e.target.value)} className="bg-card pl-9" /></label><select aria-label="Filtrer les responsables" value={group} onChange={(e) => setGroup(e.target.value)} className="h-9 max-w-full rounded-md border border-input bg-card px-3 text-sm"><option value="all">Toutes les institutions</option>{Object.entries(institutionalGroups).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></div>
    <p role="status" className="mt-4 text-sm text-muted-foreground">{people.length} personne{people.length === 1 ? "" : "s"} · Sources consultées le 7 décembre 2026</p>
    {people.length === 0 && <p className="py-8 text-muted-foreground">Aucun responsable ne correspond à cette recherche.</p>}
    {(Object.keys(institutionalGroups) as InstitutionalGroup[]).map((key) => {
      const members = people.filter((person) => person.group === key);
      if (!members.length) return null;
      return <div key={key} className="mt-10"><h3 className="border-b border-border pb-4 font-display text-3xl">{institutionalGroups[key]}</h3><div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{members.map((person) => <article key={person.name} className="flex min-w-0 flex-col rounded-sm border border-border bg-card p-6"><div className="flex items-start gap-3"><Landmark aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" /><p className="text-xs uppercase leading-relaxed tracking-wide text-muted-foreground">{person.institution}</p></div><h4 className="mt-5 break-words font-display text-2xl">{person.name}</h4><p className="mt-2 text-sm font-medium leading-relaxed text-primary">{person.role}</p><p className="mt-4 text-sm leading-relaxed text-muted-foreground">{person.context}</p><div className="mt-auto pt-5">{person.email && <a href={`mailto:${person.email}`} className="mb-3 flex items-start gap-2 break-all text-sm text-primary hover:underline"><Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0" /><span>{person.email}</span></a>}<Button asChild variant="link" className="h-auto max-w-full whitespace-normal px-0 text-left"><a href={person.source} target="_blank" rel="noopener noreferrer" aria-label={`Source officielle pour ${person.name}`}><span>{person.sourceLabel}</span><ExternalLink className="size-4 shrink-0" /></a></Button></div></article>)}</div></div>;
    })}
  </section>;
}