import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Shell, PageHero } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/demarches")({
  staticData: { sitemap: true },
  head: () => pageHead("/demarches", "Carte de collectionneur et enregistrement d’œuvre — ICOM UNESCO Cameroun", "Préparez une demande de carte de collectionneur, d’enregistrement d’œuvre ou de titre de propriété au Cameroun : pièces privées et examen administratif."),
  component: Demarches,
});
function Demarches() {
  return <Shell>
    <PageHero eyebrow="Démarches patrimoniales" title="Carte de collectionneur et dossiers d’œuvres" intro="Une demande documentée, un dossier privé et une décision administrative distincte du paiement." />
    <div className="mx-auto max-w-7xl px-5 py-14">
      <div className="grid gap-10 md:grid-cols-3">
        <section><h2 className="font-display text-3xl">Carte de collectionneur</h2><p className="mt-4 leading-relaxed text-muted-foreground">Déposez votre demande depuis votre compte et renseignez les informations demandées dans le formulaire. Retrouvez ensuite votre dossier et son état d’avancement dans votre espace personnel.</p></section>
        <section><h2 className="font-display text-3xl">Enregistrement d’une œuvre</h2><p className="mt-4 leading-relaxed text-muted-foreground">Rassemblez les informations sur l’objet, sa catégorie et les pièces disponibles. Une photo et les documents de votre dossier aident l’administration à examiner la demande ; le dépôt ne constitue pas une expertise d’authenticité.</p></section>
        <section><h2 className="font-display text-3xl">Demande de titre de propriété</h2><p className="mt-4 leading-relaxed text-muted-foreground">Présentez les éléments qui étayent votre demande. Le formulaire, le dossier soumis et le paiement ne prouvent pas à eux seuls la propriété et n’entraînent aucune délivrance automatique.</p></section>
      </div>
      <section className="mt-12 border-t border-border py-10">
        <h2 className="font-display text-3xl">Préparer et suivre votre dossier</h2>
        <ol className="mt-6 grid list-inside list-decimal gap-6 text-muted-foreground md:grid-cols-3"><li>Créez un compte ou connectez-vous.</li><li>Choisissez la démarche et complétez les informations et pièces demandées.</li><li>Consultez le récapitulatif et suivez le dossier dans votre espace.</li></ol>
        <p className="mt-6 max-w-3xl leading-relaxed text-muted-foreground">Vos pièces restent privées et accessibles à vous et à l’administration. Les frais éventuels sont fixés après examen ; un lien de paiement sécurisé vous est alors transmis dans votre espace. Une fiche documentaire publique n’apparaît qu’après publication par l’administration.</p>
        <Button asChild size="lg" className="mt-7"><Link to="/collectionneur">Ouvrir mon espace collectionneur <ArrowRight /></Link></Button>
      </section>
      <section className="border-t border-border pt-10"><h2 className="font-display text-3xl">Consulter une référence déjà publiée</h2><p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">La vérification par identifiant permet de consulter un certificat enregistré ou une fiche descriptive publiée avec ses éventuels avis de réserve. Une fiche ne remplace ni un certificat d’authenticité ni un titre de propriété.</p><Button asChild variant="link" className="mt-4 px-0"><Link to="/verification">Vérifier un certificat ou une fiche <ArrowRight /></Link></Button></section>
    </div>
  </Shell>;
}
