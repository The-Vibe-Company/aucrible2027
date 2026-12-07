import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/**
 * Le robots.txt de la production, servi tel quel par tous les déploiements : les pages publiques s'explorent, /api
 * non. Une prévisualisation ne s'interdit pas ici : ses pages disent noindex (src/app/layout.tsx), ce que les moteurs
 * ne liraient pas si robots.txt les empêchait d'entrer. Les pages personnelles (résultats, transfert…) disent noindex
 * elles-mêmes, pour la même raison.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${SITE}/sitemap.xml`,
  };
}
