import type { Metadata } from "next";

/**
 * Le site pour les moteurs de recherche et les aperçus de liens : son adresse de production, son nom, son image de
 * partage, et ce que chaque page ajoute à ses métadonnées (adresse canonique, Open Graph). Rien ici ne change un titre
 * ni une description : ce sont ceux de chaque page.
 */

/** L'adresse de production : canoniques, sitemap et robots.txt la donnent toujours, même sur une prévisualisation. */
export const SITE = "https://decrypte2027.com";

export const NOM_DU_SITE = "Décrypte 2027";

/** La description du site, celle du layout. */
export const DESCRIPTION_DU_SITE = "Sujet par sujet, ce que chaque proposition des programmes change, chiffres et sources à l'appui.";

/**
 * Seul le déploiement de production se laisse indexer : les prévisualisations et les serveurs locaux disent noindex,
 * sans rien interdire dans robots.txt (VERCEL_ENV, lu au build).
 */
export const EN_PRODUCTION = process.env.VERCEL_ENV === "production";

/** Pour une page que les moteurs ne doivent pas garder (résultats personnels, outils de l'appareil…). */
export const NE_PAS_INDEXER = { index: false } as const;

/** L'image des aperçus de liens : le logo du site (src/app/apple-icon.png), carré, d'où la carte Twitter « summary ». */
export const IMAGE_DE_PARTAGE = { url: "/apple-icon.png", width: 180, height: 180, alt: NOM_DU_SITE, type: "image/png" };

/** L'Open Graph commun : chaque page y ajoute son adresse. */
export const OPEN_GRAPH = {
  type: "website",
  siteName: NOM_DU_SITE,
  locale: "fr_FR",
  title: NOM_DU_SITE,
  description: DESCRIPTION_DU_SITE,
  images: [IMAGE_DE_PARTAGE],
} satisfies Metadata["openGraph"];

/**
 * Ce qu'une page indexable ajoute à ses métadonnées : son adresse canonique (relative, complétée par metadataBase) et
 * la même adresse dans son Open Graph. `apercu` reprend, pour l'Open Graph, le titre et la description que la page a
 * déjà, sans les changer.
 */
export function adresseDeLaPage(chemin: string, apercu?: { title: string; description: string }): Metadata {
  return { alternates: { canonical: chemin }, openGraph: { ...OPEN_GRAPH, ...apercu, url: chemin } };
}

/** Les données structurées du site (schema.org) : le site et l'organisation qui le publie. */
export const DONNEES_STRUCTUREES = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE}/#site`,
      url: `${SITE}/`,
      name: NOM_DU_SITE,
      description: DESCRIPTION_DU_SITE,
      inLanguage: "fr-FR",
      publisher: { "@id": `${SITE}/#organisation` },
    },
    {
      "@type": "Organization",
      "@id": `${SITE}/#organisation`,
      name: NOM_DU_SITE,
      url: `${SITE}/`,
      logo: `${SITE}${IMAGE_DE_PARTAGE.url}`,
    },
  ],
};
