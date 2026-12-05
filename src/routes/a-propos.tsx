import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, ShieldCheck, Users, Mail } from "lucide-react";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { images } from "@/data/site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/a-propos")({
  staticData: { sitemap: true },
  head: () => pageHead("/a-propos", "À propos et représentants — ICOM UNESCO Cameroun", "Découvrez la démarche du portail ICOM UNESCO Cameroun : transmission du patrimoine, documentation des œuvres, musées et présentation des représentants.", { type: "AboutPage" }),
  component: About,
});

function About() {
  return <Shell>
    <section className="relative isolate overflow-hidden bg-ink text-ink-foreground">
      <img src={images.hall} alt="Vue illustrative d’une salle d’exposition muséale" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-ink/65" />
      <div className="mx-auto max-w-7xl px-5 py-16 md:py-24">
        <p className="text-xs uppercase tracking-widest text-gold">À propos · Notre démarche</p>
        <h1 className="mt-5 max-w-3xl font-display text-4xl leading-tight md:text-6xl">ICOM UNESCO Cameroun</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed">Le patrimoine se transmet à travers les œuvres, mais aussi à travers celles et ceux qui les préservent.</p>
      </div>
    </section>

    <section className="mx-auto grid max-w-7xl gap-8 px-5 py-14 md:grid-cols-[1fr_2fr] md:py-20">
      <div><p className="text-xs uppercase tracking-widest text-primary">Notre engagement</p><h2 className="mt-3 font-display text-4xl">Un patrimoine vivant,<br className="hidden md:block" /> une mémoire partagée.</h2></div>
      <div className="space-y-5 text-lg leading-relaxed text-muted-foreground"><p>Ce portail rassemble des ressources autour des musées, des œuvres et des démarches patrimoniales au Cameroun. Sa démarche : rendre la culture plus accessible et donner toute leur place aux histoires des objets et des communautés.</p><p>Connaître une œuvre, c’est aussi s’intéresser à son origine, à sa transmission et aux informations qui permettent de la documenter avec rigueur.</p></div>
    </section>

    <section className="border-y border-border bg-secondary/40">
      <div className="mx-auto max-w-7xl px-5 py-14">
        <p className="text-xs uppercase tracking-widest text-primary">Nos priorités</p>
        <h2 className="mt-3 font-display text-4xl">Préserver. Documenter. Transmettre.</h2>
        <div className="mt-10 grid gap-10 md:grid-cols-3">
          {[{ icon: ShieldCheck, title: "Préserver la mémoire", body: "Porter attention aux œuvres, à leur provenance et aux témoignages qui éclairent leur parcours." }, { icon: BookOpen, title: "Documenter avec rigueur", body: "Distinguer les informations disponibles, les éléments à compléter et les réserves nécessaires à une lecture responsable." }, { icon: Users, title: "Partager les cultures", body: "Faire découvrir la diversité des patrimoines camerounais et favoriser le dialogue entre publics, collectionneurs et acteurs des musées." }].map(({ icon: Icon, title, body }) => <div key={title} className="border-t border-border pt-6"><Icon className="size-7 text-primary" /><h3 className="mt-5 font-display text-2xl">{title}</h3><p className="mt-3 leading-relaxed text-muted-foreground">{body}</p></div>)}
        </div>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-5 py-14 md:py-20">
      <div className="grid gap-8 md:grid-cols-[1fr_2fr]"><div><p className="text-xs uppercase tracking-widest text-primary">Les femmes et les hommes</p><h2 className="mt-3 font-display text-4xl">Nos représentants</h2></div><div className="border-l-2 border-primary pl-6"><p className="font-display text-2xl">Une présentation officielle à venir</p><p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">La composition de l’équipe, les noms des représentants, leurs fonctions et leurs portraits seront présentés après validation des informations et des autorisations de publication.</p></div></div>
    </section>

    <section className="border-t border-border">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-2">
        <div><h2 className="font-display text-3xl">Une démarche de confiance</h2><p className="mt-4 leading-relaxed text-muted-foreground">La documentation d’une œuvre demande prudence et transparence. Une fiche descriptive, le dépôt d’un dossier ou un paiement ne constituent pas, à eux seuls, une preuve de propriété ni une expertise d’authenticité. Les avis de réserve font partie de cette exigence.</p><Button asChild variant="link" className="mt-4 px-0"><Link to="/demarches">Consulter les démarches <ArrowRight /></Link></Button></div>
        <div><h2 className="font-display text-3xl">Entrons en dialogue</h2><p className="mt-4 leading-relaxed text-muted-foreground">Une question, une information sur un musée ou une contribution à la documentation du patrimoine camerounais ? Adressez votre message à notre équipe.</p><Button asChild className="mt-6"><Link to="/contact"><Mail />Nous contacter</Link></Button></div>
      </div>
    </section>
  </Shell>;
}