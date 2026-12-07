import { lireArticles } from "@/lib/articles";
import { lireCorrections } from "@/lib/contenu";
import { lireLesCandidats, lireQuestionsPubliees } from "@/lib/publication";
import { DESCRIPTION_DU_SITE, NOM_DU_SITE, SITE } from "@/lib/site";

/** La phrase de l'article loi-sru (content/articles/loi-sru.mdx), reprise telle quelle. */
const CE_QUE_LE_SITE_EST = "Décrypte 2027 est un outil non lucratif et neutre, pas un sondage.";

/** Un lien markdown, le titre sur une ligne et sans crochets qui fermeraient le lien avant l'heure. */
function lien(titre: string, chemin: string): string {
  const propre = titre.replace(/\s+/g, " ").replace(/[[\]]/g, (c) => `\\${c}`).trim();
  return `- [${propre}](${SITE}${chemin})`;
}

/** Le nom de famille d'un candidat : candidats.yaml n'a que le nom complet, on en prend le dernier mot. */
function nomDeFamille(nom: string): string {
  return nom.trim().split(/\s+/).at(-1) ?? nom;
}

/**
 * L'index du site pour les moteurs IA (format llms.txt) : les mêmes pages que le sitemap, lues par les mêmes lecteurs
 * et rendues de la même façon, à la requête. Une fiche datée de demain, ou parue pendant un silence électoral, n'y
 * entre pas avant d'être publiée ; les pages en noindex (résultats, révélations, face-à-face, « Moi contre », /admin…)
 * n'y sont pas. Les titres sont ceux du site : métadonnées, menu, pied de page, fiches, articles, candidats.
 */
export async function GET(): Promise<Response> {
  const [questions, candidats] = await Promise.all([lireQuestionsPubliees(), lireLesCandidats()]);
  const corrections = lireCorrections();
  const articles = lireArticles();

  const pages = [
    lien(NOM_DU_SITE, "/"),
    lien("Décrypte 2027 : tout ça est dans les programmes", "/presentation"),
    lien("Répondre", "/questionnaire"),
    // La page n'a pas de titre à elle : le libellé du menu et du pied de page.
    lien("Toutes les questions", "/rattrapage"),
    lien("Méthode de calcul", "/methode"),
    lien("À propos", "/a-propos"),
  ];
  // Le journal n'a de lien, comme dans le sitemap, qu'une fois une correction publiée.
  if (corrections.length > 0) pages.push(lien("Journal des corrections", "/journal"));

  const fiches = [...questions].sort((a, b) => a.numero - b.numero).map((q) => lien(q.question, `/question/${q.numero}`));
  // Les candidats dans l'ordre alphabétique du nom de famille (le dernier mot du nom), un ordre neutre ; seul le nom
  // complet est affiché.
  const lesCandidats = [...candidats]
    .sort((a, b) => nomDeFamille(a.nom).localeCompare(nomDeFamille(b.nom), "fr") || a.nom.localeCompare(b.nom, "fr"))
    .map((c) => lien(c.nom, `/candidat/${c.id}`));

  const sections: [string, string[]][] = [
    ["Pages", pages],
    ["Fiches", fiches],
    ["Articles", articles.map((a) => lien(a.title, `/questions/${a.slug}`))],
    ["Candidats", lesCandidats],
  ];

  const texte = [
    `# ${NOM_DU_SITE}`,
    "",
    `> ${DESCRIPTION_DU_SITE}`,
    "",
    CE_QUE_LE_SITE_EST,
    ...sections.filter(([, lignes]) => lignes.length > 0).flatMap(([titre, lignes]) => ["", `## ${titre}`, "", ...lignes]),
    "",
  ].join("\n");

  return new Response(texte, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
