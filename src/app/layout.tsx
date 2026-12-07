import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import { Suspense } from "react";
import { BandeauCookies } from "@/components/BandeauCookies";
import { EnTete } from "@/components/EnTete";
import { JaugeDesQuestions } from "@/components/JaugeDesQuestions";
import { PiedDePage } from "@/components/PiedDePage";
import { SansReseau } from "@/components/SansReseau";
import { Visite } from "@/components/Visite";
import { lireCorrections, lireThemes, lireVideosVerrouillees } from "@/lib/contenu";
import { SCRIPT_DU_MODE } from "@/lib/mode";
import { lireQuestionsPubliees } from "@/lib/publication";
import { SCRIPT_DU_NOUVEAU_VENU } from "@/lib/reponses";
import { DONNEES_STRUCTUREES, EN_PRODUCTION, IMAGE_DE_PARTAGE, NOM_DU_SITE, OPEN_GRAPH, SITE } from "@/lib/site";
import "./kit.css";
import "./globals.css";

const affiche = Bricolage_Grotesque({ subsets: ["latin"], variable: "--police-affiche", axes: ["opsz", "wdth"] });
const texte = Instrument_Sans({ subsets: ["latin"], variable: "--police-texte" });

export const metadata: Metadata = {
  title: "Décrypte 2027",
  description: "Sujet par sujet, ce que chaque proposition des programmes change, chiffres et sources à l'appui.",
  // Les adresses relatives des métadonnées (canoniques, images) partent toujours de la production. Pas de canonique
  // ici : chaque page donne la sienne (src/lib/site.ts), une canonique héritée enverrait toutes les pages sur l'accueil.
  metadataBase: new URL(SITE),
  openGraph: OPEN_GRAPH,
  twitter: { card: "summary", title: NOM_DU_SITE, description: OPEN_GRAPH.description, images: [IMAGE_DE_PARTAGE] },
  // Seule la production se laisse indexer ; une prévisualisation ou un serveur local dit noindex (rien dans robots.txt).
  ...(EN_PRODUCTION ? {} : { robots: { index: false, follow: false } }),
};

/** La jauge en haut de chaque page, sur les questions publiées au jour de la requête. */
async function Jauge() {
  const questions = await lireQuestionsPubliees();
  return <JaugeDesQuestions questions={questions.map(({ numero, theme }) => ({ numero, theme }))} themes={lireThemes()} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${affiche.variable} ${texte.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_DU_MODE + SCRIPT_DU_NOUVEAU_VENU }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(DONNEES_STRUCTUREES).replace(/</g, "\\u003c") }}
        />
      </head>
      <body>
        <EnTete />
        <Suspense fallback={<div className="jauge"></div>}>
          <Jauge />
        </Suspense>
        {children}
        <PiedDePage videosVerrouillees={lireVideosVerrouillees().length} journal={lireCorrections().length > 0} />
        <SansReseau />
        <Visite />
        <BandeauCookies />
      </body>
    </html>
  );
}
