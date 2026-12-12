import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { createProcessor } from "@mdx-js/mdx";
import type { Heading, Nodes, Root, RootContent } from "mdast";
import remarkGfm from "remark-gfm";
import { parse } from "yaml";
import { choisirAutresArticles } from "./autres-articles";
import { lireQuestions } from "./contenu";
import { SITE } from "./site.ts";

export const TITRE_DE_L_INDEX = "Les questions en détail";
export const DESCRIPTION_DE_L_INDEX =
  "Une question de Décrypte 2027 par article\u00a0: les chiffres officiels, les options en débat et le meilleur argument de chaque camp, avec leurs sources.";

/**
 * Les articles de content/articles (un fichier .mdx par article, servi à /questions/<slug>) : leur frontmatter, validé
 * à la lecture, et leur corps MDX. Une règle non tenue fait échouer le build (generateStaticParams les lit tous), au
 * lieu de publier une page fausse. Le texte d'un article ne se corrige jamais ici : il revient à son auteur.
 */

export type SourceDeLArticle = { id: string; organisme: string; document: string; date: string; url: string };
export type QuestionFrequente = { question: string; answer: string };
export type Article = {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  ficheId: string;
  ficheNumero: number;
  datePublished: string;
  dateModified?: string;
  sources: SourceDeLArticle[];
  faq: QuestionFrequente[];
  /** Le corps MDX, sans le frontmatter. */
  corps: string;
};

const DOSSIER_DES_ARTICLES = path.join(process.cwd(), "content", "articles");
const DOSSIER_DES_FICHES = path.join(process.cwd(), "content", "questions");

/** Le titre de la section du corps qui porte la FAQ visible, reprise en FAQPage (« Questions fréquentes sur la loi SRU »). */
const TITRE_DE_LA_FAQ = /^Questions fréquentes\b/;
const LONGUEUR_MAX_DU_SEO_TITLE = 60;
const DESCRIPTION = { min: 140, max: 160 };
const JOUR = /^\d{4}-\d{2}-\d{2}$/;
/** Les tirets demi-cadratin et cadratin, interdits dans tout ce qui part en métadonnée ou en données structurées. */
const TIRETS_LONGS = /[–—]/;

/** Le texte d'un nœud markdown, sans sa mise en forme (gras, liens…). */
export function texteDe(noeud: Nodes): string {
  if ("value" in noeud && typeof noeud.value === "string" && (noeud.type === "text" || noeud.type === "inlineCode")) return noeud.value;
  if (noeud.type === "break") return " ";
  if ("children" in noeud) return (noeud.children as Nodes[]).map(texteDe).join("");
  return "";
}

/** L'arbre markdown du corps (MDX, avec les tableaux GFM). */
function arbreDu(corps: string): Root {
  return createProcessor({ remarkPlugins: [remarkGfm] }).parse(corps) as Root;
}

/** Les questions (H3) et réponses (le texte qui suit, sans mise en forme) de la section FAQ visible du corps. */
export function faqVisible(arbre: Root): QuestionFrequente[] | null {
  const debut = arbre.children.findIndex((n) => n.type === "heading" && n.depth === 2 && TITRE_DE_LA_FAQ.test(texteDe(n)));
  if (debut === -1) return null;
  const faq: QuestionFrequente[] = [];
  for (const noeud of arbre.children.slice(debut + 1) as RootContent[]) {
    if (noeud.type === "heading" && noeud.depth <= 2) break;
    if (noeud.type === "heading" && noeud.depth === 3) faq.push({ question: texteDe(noeud), answer: "" });
    else if (faq.length > 0) {
      const derniere = faq[faq.length - 1];
      derniere.answer = [derniere.answer, texteDe(noeud)].filter(Boolean).join(" ");
    } else {
      throw new Error("du texte précède la première question de la FAQ");
    }
  }
  return faq.map((q) => ({ question: q.question.trim(), answer: q.answer.replace(/\s+/g, " ").trim() }));
}

/** Le frontmatter YAML et le corps d'un fichier .mdx. */
function separer(source: string): { frontmatter: unknown; corps: string } {
  const morceaux = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(source);
  if (!morceaux) throw new Error("frontmatter absent (le fichier doit commencer par ---)");
  return { frontmatter: parse(morceaux[1]), corps: morceaux[2] };
}

const estTexte = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;

/** Lit et valide un article ; toute règle non tenue lève une erreur qui nomme le fichier et la règle. */
function lireArticle(fichier: string): Article {
  const nom = path.basename(fichier, ".mdx");
  const echec = (regle: string): never => {
    throw new Error(`content/articles/${nom}.mdx : ${regle}`);
  };
  let separe: { frontmatter: unknown; corps: string };
  try {
    separe = separer(readFileSync(fichier, "utf8"));
  } catch (erreur) {
    return echec((erreur as Error).message);
  }
  const fm = (separe.frontmatter ?? {}) as Record<string, unknown>;

  for (const champ of ["title", "seoTitle", "description", "slug", "ficheId", "datePublished"]) {
    if (!estTexte(fm[champ])) echec(`le champ « ${champ} » manque ou est vide`);
  }
  if (typeof fm.ficheNumero !== "number" || !Number.isInteger(fm.ficheNumero)) echec("le champ « ficheNumero » manque ou n'est pas un entier");
  if (!Array.isArray(fm.sources) || fm.sources.length === 0) echec("le champ « sources » manque ou est vide");
  if (!Array.isArray(fm.faq) || fm.faq.length === 0) echec("le champ « faq » manque ou est vide");

  const article = { ...fm, corps: separe.corps } as Article;
  for (const [i, s] of article.sources.entries()) {
    for (const champ of ["id", "organisme", "document", "date", "url"] as const) {
      if (!estTexte(s?.[champ])) echec(`sources[${i}] : le champ « ${champ} » manque`);
    }
    if (!/^https?:\/\//.test(s.url)) echec(`sources[${i}] : l'url n'est pas une adresse http(s)`);
  }
  for (const [i, q] of article.faq.entries()) {
    if (!estTexte(q?.question) || !estTexte(q?.answer)) echec(`faq[${i}] : la question ou la réponse manque`);
  }

  if (article.slug !== nom) echec(`le slug « ${article.slug} » ne correspond pas au nom du fichier « ${nom} »`);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.slug)) echec(`le slug « ${article.slug} » n'est pas une adresse simple (a-z, 0-9, -)`);
  if ([...article.seoTitle].length > LONGUEUR_MAX_DU_SEO_TITLE) {
    echec(`seoTitle fait ${[...article.seoTitle].length} caractères (${LONGUEUR_MAX_DU_SEO_TITLE} au plus)`);
  }
  const longueur = [...article.description].length;
  if (longueur < DESCRIPTION.min || longueur > DESCRIPTION.max) {
    echec(`description fait ${longueur} caractères (entre ${DESCRIPTION.min} et ${DESCRIPTION.max})`);
  }
  if (!JOUR.test(article.datePublished)) echec("datePublished n'est pas une date AAAA-MM-JJ");
  if (article.dateModified !== undefined && !(estTexte(article.dateModified) && JOUR.test(article.dateModified))) {
    echec("dateModified n'est pas une date AAAA-MM-JJ");
  }

  const fiche = path.join(DOSSIER_DES_FICHES, `${article.ficheId}.yaml`);
  if (!/^[a-z0-9-]+$/.test(article.ficheId) || !existsSync(fiche)) echec(`ficheId « ${article.ficheId} » : aucune fiche content/questions/${article.ficheId}.yaml`);
  const numero = (parse(readFileSync(fiche, "utf8")) as { numero?: number }).numero;
  if (numero !== article.ficheNumero) echec(`ficheNumero ${article.ficheNumero} ne correspond pas au numéro ${numero} de la fiche ${article.ficheId}`);

  const indexe = [article.title, article.seoTitle, article.description, ...article.faq.flatMap((q) => [q.question, q.answer])];
  if (indexe.some((t) => TIRETS_LONGS.test(t))) echec("un tiret cadratin ou demi-cadratin dans le titre, la description ou la FAQ");

  let arbre: Root;
  try {
    arbre = arbreDu(article.corps);
  } catch (erreur) {
    return echec(`le corps n'est pas du MDX valide (${(erreur as Error).message})`);
  }
  const h1 = arbre.children.filter((n): n is Heading => n.type === "heading" && n.depth === 1);
  if (h1.length !== 1) echec(`le corps doit avoir exactement un titre « # » (il en a ${h1.length})`);
  if (texteDe(h1[0]).trim() !== article.title) echec(`le titre « # » du corps n'est pas égal à title`);

  // La FAQPage ne décrit que ce que la page montre : les questions et réponses du frontmatter sont celles du bloc visible.
  let visible: QuestionFrequente[] | null;
  try {
    visible = faqVisible(arbre);
  } catch (erreur) {
    return echec(`FAQ : ${(erreur as Error).message}`);
  }
  if (!visible) echec("faq est rempli, mais le corps n'a pas de section « ## Questions fréquentes… » visible");
  if (visible!.length !== article.faq.length) echec(`faq a ${article.faq.length} questions, le bloc visible en a ${visible!.length}`);
  for (const [i, q] of article.faq.entries()) {
    if (visible![i].question !== q.question.trim()) echec(`faq[${i}] : la question diffère du H3 visible (« ${visible![i].question} »)`);
    if (visible![i].answer !== q.answer.replace(/\s+/g, " ").trim()) echec(`faq[${i}] : la réponse diffère du texte visible sous « ${q.question} »`);
  }

  return article;
}

let cache: Article[] | undefined;

/** Tous les articles, validés, triés par numéro de fiche. */
export function lireArticles(): Article[] {
  if (cache) return cache;
  const fichiers = existsSync(DOSSIER_DES_ARTICLES) ? readdirSync(DOSSIER_DES_ARTICLES).filter((f) => f.endsWith(".mdx")) : [];
  cache = fichiers.map((f) => lireArticle(path.join(DOSSIER_DES_ARTICLES, f))).sort((a, b) => a.ficheNumero - b.ficheNumero || a.slug.localeCompare(b.slug));
  return cache;
}

/** Un article par son slug, ou undefined. */
export function trouverArticle(slug: string): Article | undefined {
  return lireArticles().find((a) => a.slug === slug);
}

/** La date de dernière modification d'un article : dateModified, sinon datePublished ; jamais la date du build. */
export const dateDeModification = (article: Article) => article.dateModified ?? article.datePublished;

/** Les données structurées de l'index, dans l'ordre des articles affichés. */
export function donneesStructureesDeLIndex(articles: Article[]) {
  const url = `${SITE}/questions`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#page`,
        url,
        name: TITRE_DE_L_INDEX,
        description: DESCRIPTION_DE_L_INDEX,
        inLanguage: "fr-FR",
        isPartOf: { "@id": `${SITE}/#site` },
        breadcrumb: { "@id": `${url}#ariane` },
        mainEntity: { "@id": `${url}#liste` },
      },
      {
        "@type": "ItemList",
        "@id": `${url}#liste`,
        itemListOrder: "https://schema.org/ItemListOrderAscending",
        numberOfItems: articles.length,
        itemListElement: articles.map((article, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: `${url}/${article.slug}`,
          name: article.title,
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#ariane`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: TITRE_DE_L_INDEX, item: url },
        ],
      },
    ],
  };
}

/** Jusqu'à n autres articles à proposer en bas d'un article : même thème de fiche d'abord, puis l'ordre des fiches. */
export function autresArticles(article: Article, n = 3): Article[] {
  const themes = new Map(lireQuestions().map((q) => [q.numero, q.theme]));
  return choisirAutresArticles(article, lireArticles(), themes, n);
}
