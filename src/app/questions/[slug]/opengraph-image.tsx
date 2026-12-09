import { ImageResponse } from "next/og";
import { cloneElement } from "react";
import { notFound } from "next/navigation";
import { Logo } from "@/components/Logo";
import { lireArticles, trouverArticle } from "@/lib/articles";
import { NOM_DU_SITE } from "@/lib/site";

/**
 * L'image de partage d'un article (Open Graph, que Next reprend pour Twitter) : la question de l'article, son titre
 * tel quel, le numéro de sa fiche et le nom du site, aux couleurs de kit.css (--table, --table-2, --table-3, --chalk,
 * --muted, --eco) et avec le logo du site. Une image par article, toutes prérendues au build.
 *
 * La police : celle par défaut de next/og (Geist Regular, livrée avec next). Les polices du site (Bricolage Grotesque,
 * Instrument Sans) ne sont dans le dépôt qu'en woff2 variable (next/font, @fontsource-variable), qu'ImageResponse
 * (satori) ne sait pas lire.
 */

export const alt = `La question de l'article, sur ${NOM_DU_SITE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Les mêmes adresses que la page : une image par article de content/articles. */
export function generateStaticParams() {
  return lireArticles().map((a) => ({ slug: a.slug }));
}

/** Les couleurs de kit.css (:root, mode sombre par défaut), reprises telles quelles. */
const TABLE = "#1D1838";
const TABLE_2 = "#29224C";
const TABLE_3 = "#3B3369";
const CHALK = "#F6F3FF";
const MUTED = "#B9B1DE";
const ECO = "#FFC21F";

/**
 * La taille du titre, la plus grande qui le laisse tenir en entier dans le cadre (titre jamais coupé ni raccourci) :
 * le nombre de lignes est estimé à 0,52 em par caractère (la police par défaut de next/og en fait un peu moins), plus
 * une ligne de marge pour les mots qui ne se coupent pas en fin de ligne.
 */
const LARGEUR_DU_TITRE = 1200 - 2 * 64 - 2 * 48;
function tailleDuTitre(titre: string): number {
  for (const taille of [84, 76, 70, 64, 58, 52, 48, 44, 40]) {
    const parLigne = Math.floor(LARGEUR_DU_TITRE / (taille * 0.52));
    const lignes = Math.ceil([...titre].length / parLigne) + 1;
    if (lignes * taille * 1.1 <= 320) return taille;
  }
  return 36;
}

/**
 * Le titre, au caractère près, en groupes qui ne se coupent pas : là où le site met ses espaces fines
 * (CorpsDeLArticle.tsx), « 25 % », « sol ? »… restent ensemble. satori couperait sur une espace insécable : chaque
 * groupe est donc un bloc, et les blocs reviennent à la ligne entre eux, séparés par une espace.
 */
const groupesDuTitre = (titre: string) =>
  titre
    .replace(/(\d) (?=[%€])/g, "$1\u00a0")
    .replace(/« /g, "«\u00a0")
    .replace(/ (?=[»:;!?])/g, "\u00a0")
    .split(" ");

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const article = trouverArticle((await params).slug);
  if (!article) notFound();
  const taille = tailleDuTitre(article.title);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", padding: 64, background: TABLE, color: CHALK }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 40, fontWeight: 800, letterSpacing: "-0.01em" }}>
            {/* Le logo de l'en-tête : satori veut la taille sur le <svg> lui-même. */}
            {cloneElement(Logo({}), { width: 60, height: 60 })}
            <div style={{ display: "flex", gap: 10 }}>
              <span>Décrypte</span>
              <span style={{ color: ECO }}>2027</span>
            </div>
          </div>
          <span style={{ fontSize: 30, fontWeight: 600, color: MUTED }}>{`Fiche n° ${article.ficheNumero}`}</span>
        </div>
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            marginTop: 40,
            marginBottom: 10,
            padding: "36px 48px",
            background: TABLE_2,
            borderRadius: 14,
            boxShadow: `0 10px 0 ${TABLE_3}`,
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              columnGap: Math.round(taille * 0.26),
              fontSize: taille,
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
              color: CHALK,
            }}
          >
            {groupesDuTitre(article.title).map((groupe, i) => (
              <span key={i}>{groupe}</span>
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
