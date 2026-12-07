import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";
import { parse } from "yaml";

// PostHog passe par le site (/ingest) plutôt que par son propre domaine, que les bloqueurs coupent (src/lib/mesure.ts).
const POSTHOG = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://eu.i.posthog.com";
const POSTHOG_FICHIERS = POSTHOG.replace(".i.posthog.com", "-assets.i.posthog.com");

/** Les numéros de toutes les fiches de content/questions, pour que le proxy réponde 404 aux autres (src/proxy.ts). */
const DOSSIER_DES_FICHES = path.join(process.cwd(), "content", "questions");
const NUMEROS = readdirSync(DOSSIER_DES_FICHES)
  .filter((fichier) => fichier.endsWith(".yaml"))
  .map((fichier) => (parse(readFileSync(path.join(DOSSIER_DES_FICHES, fichier), "utf8")) as { numero: number }).numero)
  .join(",");

const nextConfig: NextConfig = {
  env: { DECRYPTE_NUMEROS: NUMEROS },
  cacheComponents: true,
  partialPrefetching: true,
  // PostHog envoie vers des adresses à barre finale, que Next redirigerait sinon.
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return [
      { source: "/ingest/static/:chemin*", destination: `${POSTHOG_FICHIERS}/static/:chemin*` },
      { source: "/ingest/array/:chemin*", destination: `${POSTHOG_FICHIERS}/array/:chemin*` },
      { source: "/ingest/:chemin*", destination: `${POSTHOG}/:chemin*` },
    ];
  },
};

export default nextConfig;
