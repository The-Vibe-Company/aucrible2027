import type { Metadata } from "next";
import { Suspense } from "react";
import { Accueil } from "@/components/Accueil";
import { PageEnAttente } from "@/components/PageEnAttente";
import { lireThemes } from "@/lib/contenu";
import { lireLaPresentation } from "@/lib/presentation";
import { lireProchaineParution, lireQuestionsPubliees } from "@/lib/publication";
import { adresseDeLaPage, SITE } from "@/lib/site";
import "./accueil.css";
import "./presentation/presentation.css";

/**
 * L'Open Graph de l'accueil. Sa canonique est posée dans la page : `alternates.canonical` réduit toujours la racine à
 * « https://decrypte2027.com », sans la barre finale que donnent les données structurées (`url` du WebSite).
 */
export const metadata: Metadata = { openGraph: adresseDeLaPage("/").openGraph };

/** La canonique de l'accueil, avec sa barre finale comme dans les données structurées ; React la place dans le <head>. */
const CANONIQUE_DE_L_ACCUEIL = `${SITE}/`;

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
      <link rel="canonical" href={CANONIQUE_DE_L_ACCUEIL} />
      <Suspense fallback={<PageEnAttente />}>
        <Contenu />
      </Suspense>
    </>
  );
}
