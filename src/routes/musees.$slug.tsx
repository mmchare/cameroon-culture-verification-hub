import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { Shell } from "@/components/Shell";
import { museums, museumSlug } from "@/data/site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/musees/$slug")({
  staticData: { sitemap: true },
  loader: ({ params }) => {
    const museum = museums.find((m) => museumSlug(m) === params.slug);
    if (!museum) throw notFound();
    return { museum };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Musée introuvable — ICOM UNESCO Cameroun" }, { name: "robots", content: "noindex" }] };
    const m = loaderData.museum;
    return pageHead(`/musees/${params.slug}`, `${m.name} à ${m.city} — Musée au Cameroun`, `${m.name}, musée ${m.type.toLowerCase()} à ${m.city}, région ${m.region} du Cameroun. ${m.desc}`, {
      type: "WebPage",
      schema: { about: { "@type": "Museum", name: m.name, description: m.desc, address: { "@type": "PostalAddress", addressLocality: m.city, addressRegion: m.region, addressCountry: "CM" } } },
    });
  },
  notFoundComponent: () => <Shell><div className="mx-auto max-w-3xl px-5 py-24"><h1 className="font-display text-4xl">Musée introuvable</h1><Link to="/musees" className="mt-6 inline-block text-primary">Voir l’annuaire des musées</Link></div></Shell>,
  errorComponent: () => <Shell><div className="mx-auto max-w-3xl px-5 py-24"><h1 className="font-display text-4xl">Cette page n’a pas pu s’afficher</h1></div></Shell>,
  component: MuseumPage,
});

function MuseumPage() {
  const { museum: m } = Route.useLoaderData();
  const nearby = museums.filter((x) => x.region === m.region && x.name !== m.name);
  return <Shell>
    <section className="border-b border-border bg-secondary/40"><div className="mx-auto max-w-7xl px-5 py-16 md:py-24">
      <nav aria-label="Fil d’Ariane" className="text-sm text-muted-foreground"><Link to="/musees" className="hover:text-primary">Musées du Cameroun</Link> / {m.region}</nav>
      <p className="mt-6 text-xs uppercase tracking-[0.3em] text-primary">Musée {m.type}</p>
      <h1 className="mt-4 max-w-4xl font-display text-4xl leading-tight md:text-6xl">{m.name}</h1>
      <p className="mt-5 flex items-center gap-2 text-lg text-muted-foreground"><MapPin className="size-5" />{m.city}, région {m.region}, Cameroun</p>
    </div></section>
    <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 md:grid-cols-[minmax(0,1fr)_280px]">
      <section><h2 className="font-display text-3xl">Présentation</h2><p className="mt-4 text-lg leading-relaxed">{m.desc}</p>
        <p className="mt-6 text-sm text-muted-foreground">Horaires, tarifs et conditions de visite : renseignez-vous directement auprès du musée avant votre déplacement.</p></section>
      <aside className="border-t border-border pt-6 md:border-l md:border-t-0 md:pl-7 md:pt-0"><h2 className="font-display text-2xl">Autres musées · {m.region}</h2>
        {nearby.length ? <ul className="mt-4 space-y-3">{nearby.map((x) => <li key={x.name}><Link to="/musees/$slug" params={{ slug: museumSlug(x) }} className="hover:text-primary">{x.name}</Link><p className="text-sm text-muted-foreground">{x.city}</p></li>)}</ul> : <p className="mt-4 text-sm text-muted-foreground">Aucun autre musée de cette région n’est encore référencé.</p>}
        <Link to="/musees" className="mt-6 inline-block text-sm text-primary">Tout l’annuaire →</Link></aside>
    </div>
  </Shell>;
}
