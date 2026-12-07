import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageEnAttente } from "@/components/PageEnAttente";
import { Revelation } from "@/components/Revelation";
import { lireQuestions, lireThemes } from "@/lib/contenu";
import { lireLesCandidats, lireQuestionsPubliees } from "@/lib/publication";
import { adresseDeLaPage } from "@/lib/site";
import "@/app/revelation/revelation.css";

/** La révélation d'une question déjà publiée ; avec `?theme=`, « Question suivante » reste dans ce thème. */
async function RevelationPubliee({ numero, theme }: { numero: string; theme: string | null }) {
  const questions = await lireQuestionsPubliees();
  const question = questions.find((q) => String(q.numero) === numero);
  if (!question) notFound();
  return (
    <Revelation
      question={question}
      questions={questions.map(({ numero, theme }) => ({ numero, theme }))}
      candidats={await lireLesCandidats()}
      themes={lireThemes()}
      filtre={theme}
    />
  );
}

/**
 * Les adresses que connaît le contenu (les fiches du contenu), prérendues au build : leurs métadonnées (titre,
 * canonique, robots) partent ainsi dans le <head>, au lieu d'arriver plus tard dans la page.
 */
export function generateStaticParams() {
  return lireQuestions().map((q) => ({ numero: String(q.numero) }));
}

/** La révélation, sans le thème choisi (?theme=) : son adresse canonique, et la même dans son Open Graph. */
export async function generateMetadata({ params }: PageProps<"/question/[numero]/revelation">): Promise<Metadata> {
  const { numero } = await params;
  return adresseDeLaPage(`/question/${numero}/revelation`);
}

export default function PageRevelationPubliee({ params, searchParams }: PageProps<"/question/[numero]/revelation">) {
  return (
    <Suspense fallback={<PageEnAttente />}>
      {Promise.all([params, searchParams]).then(([{ numero }, { theme }]) => (
        <RevelationPubliee numero={numero} theme={typeof theme === "string" ? theme : null} />
      ))}
    </Suspense>
  );
}
