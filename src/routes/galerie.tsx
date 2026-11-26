import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Shell } from "@/components/Shell";
import { artworks } from "@/data/site";

export const Route = createFileRoute("/galerie")({
  head: () => ({ meta: [
    { title: "Galerie immersive des œuvres — ICOM Cameroun" },
    { name: "description", content: "Contemplez les chefs-d'œuvre du patrimoine camerounais en plein écran." },
    { property: "og:title", content: "Galerie immersive — ICOM Cameroun" },
    { property: "og:description", content: "Masques, trônes et terres cuites des collections camerounaises." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Galerie,
});

function Galerie() {
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (open === null) return;
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((open + 1) % artworks.length);
      if (e.key === "ArrowLeft") setOpen((open - 1 + artworks.length) % artworks.length);
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [open]);
  const a = open !== null ? artworks[open] : undefined;
  return (
    <Shell>
      <div className="bg-ink text-ink-foreground">
        <div className="mx-auto max-w-7xl px-5 pt-20 pb-10">
          <p className="text-xs uppercase tracking-[0.3em] text-gold">Galerie</p>
          <h1 className="mt-4 font-display text-5xl md:text-7xl">Les œuvres</h1>
        </div>
        {artworks.map((w, i) => (
          <section key={w.id} className={`mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:grid-cols-2 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
            <button onClick={() => setOpen(i)} className="group overflow-hidden" aria-label={`Agrandir ${w.title}`}>
              <img src={w.img} alt={w.title} loading="lazy" width={1024} height={1280} className="aspect-[4/5] w-full object-cover transition duration-1000 group-hover:scale-105" />
            </button>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-gold">{w.culture} · {w.period}</p>
              <h2 className="mt-4 font-display text-4xl md:text-5xl">{w.title}</h2>
              <p className="mt-6 text-lg leading-relaxed opacity-80">{w.story}</p>
              <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-ink-foreground/15 pt-6 text-sm">
                <div><dt className="opacity-50">Matériaux</dt><dd>{w.material}</dd></div>
                <div><dt className="opacity-50">Conservation</dt><dd>{w.museum}</dd></div>
              </dl>
            </div>
          </section>
        ))}
      </div>
      {a && open !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/95 text-ink-foreground">
          <button onClick={() => setOpen(null)} className="absolute right-5 top-5" aria-label="Fermer"><X /></button>
          <button onClick={() => setOpen((open - 1 + artworks.length) % artworks.length)} className="absolute left-4" aria-label="Précédent"><ChevronLeft className="h-8 w-8" /></button>
          <figure className="max-h-full p-10 text-center">
            <img src={a.img} alt={a.title} className="mx-auto max-h-[80vh] object-contain" />
            <figcaption className="mt-4 font-display text-2xl">{a.title}</figcaption>
          </figure>
          <button onClick={() => setOpen((open + 1) % artworks.length)} className="absolute right-4" aria-label="Suivant"><ChevronRight className="h-8 w-8" /></button>
        </div>
      )}
    </Shell>
  );
}
