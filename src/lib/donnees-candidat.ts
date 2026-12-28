import type { Candidat } from "./contenu";
import { SITE } from "./site.ts";

/**
 * Les données structurées de la fiche d'un candidat, en un seul @graph : la page, la personne et le fil d'Ariane. Les
 * mêmes champs pour tous, retirés compris, et rien qui ne vienne de content/candidats.yaml : seul memberOf manque, quand
 * le parti n'y est pas renseigné.
 */
export function donneesStructureesDuCandidat(candidat: Pick<Candidat, "id" | "nom"> & { parti?: string }) {
  const url = `${SITE}/candidat/${candidat.id}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${url}#page`,
        url,
        inLanguage: "fr-FR",
        mainEntity: { "@id": `${url}#personne` },
      },
      {
        "@type": "Person",
        "@id": `${url}#personne`,
        name: candidat.nom,
        url,
        ...(candidat.parti?.trim() ? { memberOf: { "@type": "Organization", name: candidat.parti } } : {}),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#ariane`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: candidat.nom, item: url },
        ],
      },
    ],
  };
}
