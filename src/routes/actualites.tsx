import { createFileRoute } from "@tanstack/react-router";
import { PageHero, Shell } from "@/components/Shell";
import { news } from "@/data/site";

export const Route = createFileRoute("/actualites")({
  head: () => ({ meta: [
    { title: "Actualités du patrimoine — ICOM Cameroun" },
    { name: "description", content: "Événements, formations et protection du patrimoine culturel camerounais." },
    { property: "og:title", content: "Actualités du patrimoine — ICOM Cameroun" },
    { property: "og:description", content: "Les dernières nouvelles des musées du Cameroun." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => (
    <Shell>
      <PageHero eyebrow="Actualités" title="La vie du patrimoine" intro="Événements, restitutions, formations et protection des biens culturels." />
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 md:grid-cols-2">
        {news.map((n) => (
          <article key={n.slug} className="group">
            <div className="overflow-hidden"><img src={n.img} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-105" /></div>
            <p className="mt-5 text-xs uppercase tracking-widest text-primary">{n.tag} · {n.date}</p>
            <h2 className="mt-2 font-display text-3xl">{n.title}</h2>
            <p className="mt-3 text-muted-foreground">{n.excerpt}</p>
          </article>
        ))}
      </div>
    </Shell>
  ),
});
