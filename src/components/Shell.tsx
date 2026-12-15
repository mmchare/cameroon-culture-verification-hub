import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { contactEmail, whatsappPhone, whatsappUrl, yaoundeRegionalOfficeAddress } from "@/lib/contact";

const nav = [
  { to: "/musees", label: "Musées" },
  { to: "/galerie", label: "Galerie" },
  { to: "/verification", label: "Vérification" },
  { to: "/actualites", label: "Actualités" },
  { to: "/demarches", label: "Collectionneurs" },
  { to: "/a-propos", label: "À propos" },
  { to: "/contact", label: "Contact" },
  { to: "/admin", label: "Administration" },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link
            to="/"
            className="flex items-baseline gap-2"
            aria-label="ICOM UNESCO Cameroun — accueil"
          >
            <span className="font-display text-2xl font-semibold tracking-wide text-primary">ICOM UNESCO</span>
            <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Cameroun</span>
          </Link>
          <nav className="hidden gap-4 xl:flex">
            {nav.map((n) => (
              <Link key={n.to} to={n.to} className="text-sm tracking-wide text-foreground/80 hover:text-primary" activeProps={{ className: "text-primary" }}>{n.label}</Link>
            ))}
          </nav>
          <Button variant="ghost" size="icon" className="xl:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>{open ? <X /> : <Menu />}</Button>
        </div>
        {open && (
          <nav className="flex max-h-[calc(100dvh-80px)] flex-col gap-4 overflow-y-auto border-t border-border px-5 py-5 xl:hidden">
            {nav.map((n) => <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="font-display text-xl">{n.label}</Link>)}
          </nav>
        )}
      </header>
      <main className="flex-1">{children}</main>
      <footer className="bg-ink text-ink-foreground">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-3">
          <div>
            <p className="font-display text-3xl text-gold">ICOM UNESCO Cameroun</p>
            <p className="mt-3 text-sm opacity-70">Comité national du Conseil international des musées. Préserver, documenter et transmettre le patrimoine camerounais.</p>
          </div>
          <div className="text-sm opacity-80 space-y-2">
            {nav.map((n) => <Link key={n.to} to={n.to} className="block hover:text-gold">{n.label}</Link>)}
          </div>
          <div className="space-y-2 text-sm opacity-70"><address className="not-italic">{yaoundeRegionalOfficeAddress}</address><Link to="/contact" className="block hover:text-gold">Nous écrire</Link><a href={`mailto:${contactEmail}`} className="block break-all hover:text-gold">{contactEmail}</a><a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="block hover:text-gold">WhatsApp · {whatsappPhone}</a></div>
        </div>
        <p className="border-t border-ink-foreground/10 py-5 text-center text-xs opacity-50">© 2026 ICOM UNESCO Cameroun</p>
      </footer>
    </div>
  );
}

export function PageHero({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <section className="border-b border-border bg-secondary/40">
      <div className="mx-auto max-w-7xl px-5 py-16 md:py-24">
        <p className="text-xs uppercase tracking-[0.3em] text-primary">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl font-display text-4xl leading-tight md:text-6xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">{intro}</p>
      </div>
    </section>
  );
}
