import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";
import { parse } from "yaml";
import { RENUMEROTEES } from "./src/lib/renumerotation";

// PostHog passe par le site (/ingest) plutôt que par son propre domaine, que les bloqueurs coupent (src/lib/mesure.ts).
const POSTHOG = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://eu.i.posthog.com";
const POSTHOG_FICHIERS = POSTHOG.replace(".i.posthog.com", "-assets.i.posthog.com");

/** Les fiches de content/questions : leur numéro et leur fichier. */
const DOSSIER_DES_FICHES = path.join(process.cwd(), "content", "questions");
const FICHES = readdirSync(DOSSIER_DES_FICHES)
  .filter((fichier) => fichier.endsWith(".yaml"))
  .map((fichier) => ({
    numero: (parse(readFileSync(path.join(DOSSIER_DES_FICHES, fichier), "utf8")) as { numero: number }).numero,
    fichier: `content/questions/${fichier}`,
  }));

/** Les numéros de toutes les fiches, pour que le proxy réponde 404 aux autres (src/proxy.ts). */
const NUMEROS = FICHES.map((f) => f.numero).join(",");

/**
 * La date du dernier commit de chaque fichier du contenu et des pages, pour le lastModified du sitemap
 * (src/app/sitemap.ts) ; les fiches y sont rangées sous « question/<numéro> ». Un seul `git log`, au build. Sans
 * historique complet (pas de dépôt, ou un clone superficiel, où tout porterait la date du dernier commit), rien : le
 * sitemap prend alors la date de la fiche.
 */
function datesDuDepot(): Record<string, string> {
  const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024 });
  try {
    if (git("rev-parse", "--is-shallow-repository").trim() !== "false") return {};
    const dates: Record<string, string> = {};
    let date = "";
    // Du plus récent au plus ancien : la première fois qu'un fichier paraît, c'est son dernier commit.
    for (const ligne of git("log", "--format=@%cI", "--name-only", "--", "content", "src/app").split("\n")) {
      if (ligne.startsWith("@")) date = ligne.slice(1);
      else if (ligne && !(ligne in dates)) dates[ligne] = date;
    }
    const utiles = Object.fromEntries(
      Object.entries(dates).filter(([f]) => (f.startsWith("content/") && !f.startsWith("content/questions/")) || f.endsWith("/page.tsx")),
    );
    for (const { numero, fichier } of FICHES) if (dates[fichier]) utiles[`question/${numero}`] = dates[fichier];
    return utiles;
  } catch {
    return {};
  }
}

const nextConfig: NextConfig = {
  env: { DECRYPTE_NUMEROS: NUMEROS, DECRYPTE_DATES_DU_DEPOT: JSON.stringify(datesDuDepot()) },
  cacheComponents: true,
  partialPrefetching: true,
  // PostHog envoie vers des adresses à barre finale, que Next redirigerait sinon.
  skipTrailingSlashRedirect: true,
  // L'ancienne adresse d'une fiche renumérotée mène à la nouvelle, avant le proxy qui la dirait introuvable.
  async redirects() {
    return Object.entries(RENUMEROTEES).flatMap(([ancien, nouveau]) => [
      { source: `/question/${ancien}`, destination: `/question/${nouveau}`, permanent: true },
      { source: `/question/${ancien}/revelation`, destination: `/question/${nouveau}/revelation`, permanent: true },
    ]);
  },
  async rewrites() {
    return [
      { source: "/ingest/static/:chemin*", destination: `${POSTHOG_FICHIERS}/static/:chemin*` },
      { source: "/ingest/array/:chemin*", destination: `${POSTHOG_FICHIERS}/array/:chemin*` },
      { source: "/ingest/:chemin*", destination: `${POSTHOG}/:chemin*` },
    ];
  },
};

export default nextConfig;
