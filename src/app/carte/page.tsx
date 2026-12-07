import type { Metadata } from "next";
import { Suspense } from "react";
import { BandeauRetour } from "@/components/BandeauRetour";
import { CartesAPartager } from "@/components/Carte";
import { PageEnAttente } from "@/components/PageEnAttente";
import { lireThemes } from "@/lib/contenu";
import { lireAujourdhui, lireCandidatsEnLice, lireQuestionsDuCalcul } from "@/lib/publication";
import { NE_PAS_INDEXER } from "@/lib/site";
import "./carte-story.css";

/** La carte de résultat de l'appareil, à partager en image : rien à indexer. */
export const metadata: Metadata = { robots: NE_PAS_INDEXER };

/** « Ta carte » : la carte de résultat au format story, dessinée sur l'appareil à partir de ses réponses. */
async function Carte() {
  const [jour, questions, enLice] = await Promise.all([lireAujourdhui(), lireQuestionsDuCalcul(), lireCandidatsEnLice()]);
  return (
    <>
      <BandeauRetour jour={jour} vers="/resultats" libelle="Mes résultats" />
      <main className="sp">
        <section className="sp-hero" aria-labelledby="h-carte">
          <h1 id="h-carte">
            Ta carte<i>.</i>
          </h1>
          <p className="sp-lead">Une image au format story (9:16), prête pour Instagram ou TikTok. Tu choisis ce qu&apos;elle montre.</p>
        </section>
        <CartesAPartager questions={questions} candidats={enLice} themes={lireThemes()} />
      </main>
    </>
  );
}

export default function PageCarte() {
  return (
    <Suspense fallback={<PageEnAttente />}>
      <Carte />
    </Suspense>
  );
}
