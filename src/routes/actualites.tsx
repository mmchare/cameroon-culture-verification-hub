import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { PageHero, Shell } from "@/components/Shell";
import { news } from "@/data/site";

export const Route = createFileRoute("/actualites")({
  staticData: { sitemap: true },
  head: () => pageHead("/actualites", "Actualités des musées et du patrimoine camerounais — ICOM UNESCO Cameroun", "Parcourez les sujets du patrimoine culturel camerounais : musées, documentation, conservation et restitution. Contenus de démonstration à confirmer.", { type: "CollectionPage" }),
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
