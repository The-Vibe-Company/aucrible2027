import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Fiche } from "@/components/Fiche";
import { PageEnAttente } from "@/components/PageEnAttente";
import { lireQuestions, lireThemes } from "@/lib/contenu";
import { lireQuestionsPubliees } from "@/lib/publication";
import { adresseDeLaPage } from "@/lib/site";

/** La fiche d'une question déjà publiée, ouverte depuis le rattrapage. Une autre adresse n'existe pas. */
async function QuestionPubliee({ numero }: { numero: string }) {
  const question = (await lireQuestionsPubliees()).find((q) => String(q.numero) === numero);
  const theme = question && lireThemes().find((t) => t.id === question.theme);
  if (!question || !theme) notFound();
  return <Fiche question={question} theme={theme} revelation={`/question/${question.numero}/revelation`} />;
}

/**
 * Les adresses que connaît le contenu (les fiches du contenu), prérendues au build : leurs métadonnées (titre,
 * canonique, robots) partent ainsi dans le <head>, au lieu d'arriver plus tard dans la page.
 */
export function generateStaticParams() {
  return lireQuestions().map((q) => ({ numero: String(q.numero) }));
}

/** La fiche : son adresse canonique, et la même dans son Open Graph. */
export async function generateMetadata({ params }: PageProps<"/question/[numero]">): Promise<Metadata> {
  const { numero } = await params;
  return adresseDeLaPage(`/question/${numero}`);
}

export default function PageQuestion({ params }: PageProps<"/question/[numero]">) {
  return <Suspense fallback={<PageEnAttente />}>{params.then(({ numero }) => <QuestionPubliee numero={numero} />)}</Suspense>;
}
