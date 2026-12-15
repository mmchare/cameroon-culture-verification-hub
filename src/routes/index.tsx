import { pageHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardPlus, ShieldCheck } from "lucide-react";
import { Shell } from "@/components/Shell";
import { HomeChatbot } from "@/components/HomeChatbot";
import { artworks, images, museums, news } from "@/data/site";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => pageHead("/", "Musées et patrimoine culturel du Cameroun — ICOM UNESCO Cameroun", "Explorez les musées du Cameroun, les arts bamiléké, bamoun et sao. Consultez les fiches documentaires et vérifiez un certificat par référence."),
  component: Index,
});

function Index() {
  return (
    <Shell>
      <section className="relative h-[88vh] min-h-[560px] overflow-hidden bg-ink text-ink-foreground">
        <img src={images.hall} alt="Salle d'exposition" className="absolute inset-0 h-full w-full object-cover opacity-60 animate-[slowzoom_20s_ease-out_forwards]" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-5 pb-20">
          <p className="text-xs uppercase tracking-[0.35em] text-gold">ICOM UNESCO Cameroun · Musées et patrimoine</p>
          <h1 className="mt-5 max-w-4xl font-display text-5xl leading-[1.05] md:text-7xl">Le patrimoine camerounais, <em className="text-gold">gardé vivant.</em></h1>
          <p className="mt-6 max-w-xl text-lg opacity-80">Explorez les musées du pays, contemplez les œuvres majeures et vérifiez l'authenticité des documents patrimoniaux.</p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link to="/galerie" className="inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-medium text-ink hover:opacity-90">Entrer dans la galerie <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/verification" className="inline-flex items-center gap-2 rounded-full border border-ink-foreground/30 px-7 py-3 text-sm hover:bg-ink-foreground/10"><ShieldCheck className="h-4 w-4" /> Vérifier un certificat</Link>
            <Link to="/collectionneur" className="inline-flex items-center gap-2 rounded-full border border-ink-foreground/30 px-7 py-3 text-sm hover:bg-ink-foreground/10"><ClipboardPlus className="h-4 w-4" /> Demander une carte ou enregistrer un objet</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-5 py-16 md:grid-cols-4">
        {[[museums.length + "+", "Musées référencés"], ["10", "Régions couvertes"], ["250", "Ethnies représentées"], ["1966", "Comité fondé"]].map(([n, l]) => (
          <div key={l} className="border-l-2 border-primary pl-5"><p className="font-display text-4xl text-primary">{n}</p><p className="text-sm text-muted-foreground">{l}</p></div>
        ))}
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12">
        <div className="flex items-end justify-between"><h2 className="font-display text-4xl md:text-5xl">Œuvres à la une</h2><Link to="/galerie" className="text-sm text-primary">Toute la galerie →</Link></div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {artworks.map((a) => (
            <Link to="/galerie" key={a.id} className="group block overflow-hidden rounded-sm bg-ink">
              <img src={a.img} alt={a.title} loading="lazy" width={1024} height={1280} className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-105" />
              <div className="bg-card p-5"><p className="text-xs uppercase tracking-widest text-primary">{a.culture}</p><p className="mt-1 font-display text-2xl">{a.title}</p></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20">
        <h2 className="font-display text-4xl md:text-5xl">Actualités du patrimoine</h2>
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {news.slice(0, 2).map((n) => (
            <Link to="/actualites" key={n.slug} className="group grid gap-5 sm:grid-cols-[180px_1fr]">
              <img src={n.img} alt="" loading="lazy" className="aspect-square w-full object-cover" />
              <div><p className="text-xs uppercase tracking-widest text-primary">{n.tag} · {n.date}</p><p className="mt-2 font-display text-2xl group-hover:text-primary">{n.title}</p><p className="mt-2 text-sm text-muted-foreground">{n.excerpt}</p></div>
            </Link>
          ))}
        </div>
      </section>
      <HomeChatbot />
    </Shell>
  );
}
