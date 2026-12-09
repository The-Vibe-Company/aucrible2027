import { readFileSync } from "node:fs";
import path from "node:path";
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
 * Les polices du site : Bricolage Grotesque (--display) pour le titre et le nom du site, Instrument Sans (--text) pour
 * le numéro de fiche. ImageResponse (satori) ne lit ni le woff2 ni les polices variables : _polices/ en garde des
 * instances TTF statiques, tirées des woff2 latins de @fontsource-variable avec fontTools (varLib.instancer) aux
 * réglages du site : Bricolage Grotesque wght 800, wdth 85, opsz 96 (.art-tete h1, .brand) ; Instrument Sans wght 600,
 * wdth 100 (.qnum). Bricolage Grotesque y est sans sa table GPOS (crénage) : satori dessine le titre avec le crénage
 * mais mesure ses blocs sans lui, ce qui laissait un blanc en trop après « Faut-il ». Licence : _polices/OFL.txt.
 *   instantiateVariableFont(TTFont(woff2), {"wght": 800, "wdth": 85, "opsz": 96}) ; del font["GPOS"] ; save(ttf)
 */

export const alt = `La question de l'article, sur ${NOM_DU_SITE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Les mêmes adresses que la page : une image par article de content/articles. */
export function generateStaticParams() {
  return lireArticles().map((a) => ({ slug: a.slug }));
}

/**
 * Lues une fois, en synchrone, au chargement du module : une lecture asynchrone (non mise en cache) ferait de l'image
 * une route dynamique sous Cache Components, au lieu d'une image prérendue au build.
 */
const POLICES = path.join(process.cwd(), "src", "app", "questions", "[slug]", "_polices");
const POLICE_AFFICHE = readFileSync(path.join(POLICES, "BricolageGrotesque-ExtraBold.ttf"));
const POLICE_TEXTE = readFileSync(path.join(POLICES, "InstrumentSans-SemiBold.ttf"));
const AFFICHE = "Bricolage Grotesque";
const TEXTE = "Instrument Sans";

/** Les couleurs de kit.css (:root, mode sombre par défaut), reprises telles quelles. */
const TABLE = "#1D1838";
const TABLE_2 = "#29224C";
const TABLE_3 = "#3B3369";
const CHALK = "#F6F3FF";
const MUTED = "#B9B1DE";
const ECO = "#FFC21F";

/**
 * La taille du titre, la plus grande qui le laisse tenir en entier dans le cadre (titre jamais coupé ni raccourci) :
 * le nombre de lignes est estimé à 0,44 em par caractère (Bricolage Grotesque, wdth 85, en fait environ 0,38), plus
 * une ligne de marge pour les mots qui ne se coupent pas en fin de ligne.
 */
const LARGEUR_DU_TITRE = 1200 - 2 * 64 - 2 * 48;
function tailleDuTitre(titre: string): number {
  for (const taille of [96, 90, 84, 76, 70, 64, 58, 52, 48, 44, 40]) {
    const parLigne = Math.floor(LARGEUR_DU_TITRE / (taille * 0.44));
    const lignes = Math.ceil([...titre].length / parLigne) + 1;
    if (lignes * taille * 1.1 <= 320) return taille;
  }
  return 36;
}

/**
 * Le titre, au caractère près, en groupes qui ne se coupent pas : là où le site met ses espaces fines
 * (CorpsDeLArticle.tsx), « 25 % », « sol ? »… restent ensemble. satori couperait sur une espace insécable : chaque
 * groupe est donc un bloc, et les blocs reviennent à la ligne entre eux, séparés par l'espace de la police (0,172 em
 * dans Bricolage Grotesque wdth 85, moins l'approche de -0,02 em du titre : 0,15 em).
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
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", padding: 64, background: TABLE, color: CHALK, fontFamily: TEXTE }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: AFFICHE, fontSize: 42, fontWeight: 800, letterSpacing: "-0.01em" }}>
            {/* Le logo de l'en-tête : satori veut la taille sur le <svg> lui-même. */}
            {cloneElement(Logo({}), { width: 60, height: 60 })}
            <div style={{ display: "flex", gap: Math.round(42 * 0.16) }}>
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
              columnGap: Math.round(taille * 0.15),
              fontFamily: AFFICHE,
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
    {
      ...size,
      fonts: [
        { name: AFFICHE, data: POLICE_AFFICHE, weight: 800, style: "normal" },
        { name: TEXTE, data: POLICE_TEXTE, weight: 600, style: "normal" },
      ],
    },
  );
}
