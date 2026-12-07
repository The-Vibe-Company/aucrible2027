import { evaluateSync } from "@mdx-js/mdx";
import type { Element, ElementContent, Root, RootContent } from "hast";
import Link from "next/link";
import type { ComponentProps } from "react";
import * as runtime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import type { Article } from "@/lib/articles";

/** Le texte d'un élément HTML, pour l'ancre de son titre ou le nom de son tableau. */
function texte(noeud: ElementContent | RootContent): string {
  if (noeud.type === "text") return noeud.value;
  if ("children" in noeud) return (noeud.children as ElementContent[]).map(texte).join("");
  return "";
}

/** Une ancre lisible : « Les chiffres clés de la loi SRU » devient « les-chiffres-cles-de-la-loi-sru ». */
const ancre = (titre: string) =>
  titre
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const element = (tagName: string, properties: Element["properties"], children: ElementContent[]): Element => ({
  type: "element",
  tagName,
  properties,
  children,
});

const enfants = (noeud: Element, tagName: string) =>
  noeud.children.filter((enfant): enfant is Element => enfant.type === "element" && enfant.tagName === tagName);

/** Une cellule courte : un lien seul (« Voir la source ») ou quelques caractères (une année). */
function celluleCourte(cellule: Element): boolean {
  const contenu = cellule.children.filter((enfant) => !(enfant.type === "text" && !enfant.value.trim()));
  if (contenu.length === 1 && contenu[0].type === "element" && contenu[0].tagName === "a") return true;
  return texte(cellule).trim().length <= 6;
}

/**
 * Une espace fine insécable (typographie française) à la place d'une espace ordinaire : entre un nombre et « % » ou
 * « € », après « et avant », « : », « ; », « ! », « ? ». Le signe ne passe ainsi jamais seul à la ligne.
 */
function espacesFines(noeud: ElementContent) {
  if (noeud.type === "text")
    noeud.value = noeud.value
      .replace(/(\d) (?=[%€])/g, "$1\u202F")
      .replace(/« /g, "«\u202F")
      .replace(/ (?=[»:;!?])/g, "\u202F");
  else if (noeud.type === "element") noeud.children.forEach(espacesFines);
}

/**
 * Les cellules d'un tableau, sans en changer le texte : une colonne dont toutes les cellules sont courtes est marquée
 * art-court (étroite, sur une ligne), les autres reviennent à la ligne.
 */
function preparerTableau(tableau: Element) {
  const lignes = [...enfants(tableau, "thead"), ...enfants(tableau, "tbody")].flatMap((partie) => enfants(partie, "tr"));
  const corps = enfants(tableau, "tbody").flatMap((partie) => enfants(partie, "tr"));
  const cellules = (ligne: Element) => ligne.children.filter((c): c is Element => c.type === "element" && (c.tagName === "td" || c.tagName === "th"));
  const colonnes = Math.max(0, ...lignes.map((ligne) => cellules(ligne).length));
  for (let i = 1; i < colonnes; i++) {
    const colonne = corps.map((ligne) => cellules(ligne)[i]).filter(Boolean);
    if (!colonne.length || !colonne.every(celluleCourte)) continue;
    for (const ligne of lignes) {
      const cellule = cellules(ligne)[i];
      if (cellule) cellule.properties = { ...cellule.properties, className: ["art-court"] };
    }
  }
  tableau.children.forEach(espacesFines);
}

/**
 * La mise en page du corps, sans en changer le texte ni les niveaux de titre : le titre et le chapeau dans un en-tête,
 * chaque partie (H2) dans une section, chaque bloc (H3) dans un même cadre, quel qu'il soit, et chaque tableau dans un
 * conteneur qui défile sur téléphone, nommé par le titre de sa partie.
 */
function rehypeMiseEnPage() {
  return (arbre: Root) => {
    const tete: ElementContent[] = [];
    const sections: Element[] = [];
    let bloc: Element | null = null;
    const ancres = new Set<string>();
    const nouvelleAncre = (titre: string) => {
      let id = ancre(titre) || "partie";
      for (let n = 2; ancres.has(id); n++) id = `${ancre(titre)}-${n}`;
      ancres.add(id);
      return id;
    };

    for (const noeud of arbre.children as ElementContent[]) {
      const section = sections.at(-1);
      if (noeud.type === "element" && noeud.tagName === "h2") {
        const id = nouvelleAncre(texte(noeud));
        noeud.properties = { ...noeud.properties, id };
        sections.push(element("section", { className: ["art-section"], ariaLabelledBy: [id] }, [noeud]));
        bloc = null;
      } else if (section && noeud.type === "element" && noeud.tagName === "h3") {
        noeud.properties = { ...noeud.properties, id: nouvelleAncre(texte(noeud)) };
        bloc = element("div", { className: ["art-bloc"] }, [noeud]);
        section.children.push(bloc);
      } else if (section && noeud.type === "element" && noeud.tagName === "table") {
        const titre = texte(section.children[0]);
        preparerTableau(noeud);
        (bloc ?? section).children.push(element("div", { className: ["art-table"], role: "region", ariaLabel: `Tableau : ${titre}`, tabIndex: 0 }, [noeud]));
      } else if (section) {
        (bloc ?? section).children.push(noeud);
      } else if (!(noeud.type === "text" && !noeud.value.trim())) {
        tete.push(noeud);
      }
    }
    arbre.children = [element("header", { className: ["art-tete"] }, tete), ...sections];
  };
}

/** Un lien du corps : les liens du site passent par next/link ; celui de la fiche est le seul bouton de la page. */
function Lien({ href = "", children, ficheNumero, ...autres }: ComponentProps<"a"> & { ficheNumero: number }) {
  if (href.startsWith("/")) {
    const fiche = href === `/question/${ficheNumero}`;
    return (
      <Link href={href} className={fiche ? "btn-link art-cta" : undefined}>
        {children}
        {fiche && (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M5 12h13M13 6l6 6-6 6"
              style={{ fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" }}
            />
          </svg>
        )}
      </Link>
    );
  }
  // Les sources : un lien ordinaire, sans nofollow, ouvert dans le même onglet.
  return (
    <a href={href} {...autres}>
      {children}
    </a>
  );
}

/** Le corps d'un article, rendu au build depuis son MDX (pas de composant ni de HTML propres à l'article). */
export function CorpsDeLArticle({ article }: { article: Article }) {
  const { default: Contenu } = evaluateSync(article.corps, {
    ...runtime,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeMiseEnPage],
  });
  return <Contenu components={{ a: (props: ComponentProps<"a">) => <Lien {...props} ficheNumero={article.ficheNumero} /> }} />;
}
