import type { MetadataRoute } from "next";
import { dateDeModification, lireArticles } from "@/lib/articles";
import { lireCorrections } from "@/lib/contenu";
import { lireLesCandidats, lireQuestionsPubliees } from "@/lib/publication";
import { SITE } from "@/lib/site";

/**
 * La date du dernier commit de chaque fichier, relevée au build par next.config.ts : les fiches sous
 * « question/<numéro> », les autres sous leur chemin (content/candidats.yaml, src/app/methode/page.tsx…). Vide sans
 * historique git complet.
 */
const DATES_DU_DEPOT: Record<string, string> = JSON.parse(process.env.DECRYPTE_DATES_DU_DEPOT || "{}");

/** La date d'une page dont rien ne dit quand elle a changé : fixe, pour ne pas annoncer un changement à chaque visite. */
const DATE_PAR_DEFAUT = "2026-11-12";

/** La plus récente des dates connues (jour AAAA-MM-JJ ou date ISO complète), ou la date fixe s'il n'y en a aucune. */
function plusRecente(dates: (string | undefined)[]): string {
  const connues = dates.filter((d): d is string => !!d);
  if (connues.length === 0) return DATE_PAR_DEFAUT;
  return connues.reduce((a, b) => (Date.parse(b) > Date.parse(a) ? b : a));
}

/**
 * Le sitemap des pages publiques et indexables : l'accueil, les pages fixes, chaque fiche publiée et chaque candidat.
 * Les pages en noindex (résultats, carte, transfert, signalement, verrous, vidéo, carrousel, /admin), les révélations,
 * les face-à-face et « Moi contre », qui ne montrent que ce que l'électeur a répondu, n'y sont pas.
 * lastModified : le dernier commit du fichier quand le build a l'historique git, sinon la date de la fiche, sinon une
 * date fixe ; jamais l'heure de la requête. Les fiches sont lues à la requête, comme partout : une fiche datée de
 * demain, ou parue pendant un silence électoral, n'y entre pas avant d'être publiée.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [questions, candidats] = await Promise.all([lireQuestionsPubliees(), lireLesCandidats()]);
  const corrections = lireCorrections();

  const fiches = [...questions]
    .sort((a, b) => a.numero - b.numero)
    .map((q) => ({ url: `${SITE}/question/${q.numero}`, lastModified: plusRecente([DATES_DU_DEPOT[`question/${q.numero}`] ?? q.date]) }));
  // Une page qui liste les fiches change quand l'une d'elles change.
  const toutesLesFiches = plusRecente(fiches.map((f) => f.lastModified));
  const page = (chemin: string) => DATES_DU_DEPOT[`src/app${chemin === "/" ? "" : chemin}/page.tsx`];

  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE}/`, lastModified: plusRecente([page("/"), toutesLesFiches]) },
    { url: `${SITE}/presentation`, lastModified: plusRecente([page("/presentation"), toutesLesFiches]) },
    { url: `${SITE}/questionnaire`, lastModified: plusRecente([page("/questionnaire"), toutesLesFiches]) },
    { url: `${SITE}/rattrapage`, lastModified: plusRecente([page("/rattrapage"), toutesLesFiches]) },
    { url: `${SITE}/methode`, lastModified: plusRecente([page("/methode")]) },
    { url: `${SITE}/a-propos`, lastModified: plusRecente([page("/a-propos")]) },
  ];
  // Le journal n'a de lien, dans le pied de page, qu'une fois une correction publiée.
  if (corrections.length > 0) {
    pages.push({
      url: `${SITE}/journal`,
      lastModified: plusRecente([DATES_DU_DEPOT["content/corrections.yaml"] ?? corrections.map((c) => c.date).sort().at(-1)]),
    });
  }
  // La fiche d'un candidat montre ses positions sur toutes les fiches publiées.
  const dateDesCandidats = plusRecente([DATES_DU_DEPOT["content/candidats.yaml"], page("/candidat/[id]"), toutesLesFiches]);
  const pagesDesCandidats = candidats.map((c) => ({ url: `${SITE}/candidat/${c.id}`, lastModified: dateDesCandidats }));

  // Les articles (content/articles) et leur index, à la fin : lastModified est la date de l'article, jamais celle du build.
  const articles = lireArticles();
  const pagesDesArticles: MetadataRoute.Sitemap =
    articles.length === 0
      ? []
      : [
          { url: `${SITE}/questions`, lastModified: plusRecente(articles.map(dateDeModification)), changeFrequency: "monthly" },
          ...articles.map((a) => ({ url: `${SITE}/questions/${a.slug}`, lastModified: dateDeModification(a), changeFrequency: "monthly" as const })),
        ];

  return [...pages, ...fiches, ...pagesDesCandidats, ...pagesDesArticles];
}
