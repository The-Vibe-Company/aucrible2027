import type { Metadata } from "next";
import { Suspense } from "react";
import { Accueil } from "@/components/Accueil";
import { PageEnAttente } from "@/components/PageEnAttente";
import { lireThemes } from "@/lib/contenu";
import { lireLaPresentation } from "@/lib/presentation";
import { lireProchaineParution, lireQuestionsPubliees } from "@/lib/publication";
import { OPEN_GRAPH, SITE } from "@/lib/site";
import "./accueil.css";
import "./presentation/presentation.css";

/**
 * L'Open Graph de l'accueil, sans son adresse. La canonique et og:url sont posées dans la page : Next réduit toujours
 * la racine à « https://decrypte2027.com » (dans `alternates.canonical` comme dans `openGraph.url`), sans la barre
 * finale que donnent les données structurées (`url` du WebSite).
 */
export const metadata: Metadata = { openGraph: OPEN_GRAPH };

/** L'adresse de l'accueil, avec sa barre finale comme dans les données structurées : canonique et og:url. */
const ADRESSE_DE_L_ACCUEIL = `${SITE}/`;

async function Contenu() {
  const questions = await lireQuestionsPubliees();
  const [prochaineParution, presentation] = await Promise.all([lireProchaineParution(), lireLaPresentation(questions)]);
  return (
    <Accueil
      questions={questions.map(({ numero, theme, question }) => ({ numero, theme, question }))}
      prochaineParution={prochaineParution}
      themes={lireThemes()}
      presentation={presentation}
    />
  );
}

export default function PageAccueil() {
  return (
    <>
      {/* React les place dans le <head>. */}
      <link rel="canonical" href={ADRESSE_DE_L_ACCUEIL} />
      <meta property="og:url" content={ADRESSE_DE_L_ACCUEIL} />
      <Suspense fallback={<PageEnAttente />}>
        <Contenu />
      </Suspense>
    </>
  );
}
