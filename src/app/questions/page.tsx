import type { Metadata } from "next";
import Link from "next/link";
import { lireArticles } from "@/lib/articles";
import { adresseDeLaPage } from "@/lib/site";
import { RetourAuxQuestions } from "./RetourAuxQuestions";
import "../regles.css";
import "./articles.css";

const TITRE = "Les questions en détail";
const DESCRIPTION =
  "Une question de Décrypte 2027 par article\u00a0: les chiffres officiels, les options en débat et le meilleur argument de chaque camp, avec leurs sources.";

/** L'index des articles : son titre, sa description, son adresse canonique ; indexable, comme les articles. */
export const metadata: Metadata = {
  title: { absolute: `${TITRE} | Décrypte 2027` },
  description: DESCRIPTION,
  ...adresseDeLaPage("/questions", { title: TITRE, description: DESCRIPTION }),
  robots: { index: true, follow: true },
};

/** La liste des articles (content/articles), dans l'ordre des fiches, sans en mettre aucun en avant. */
export default function PageQuestions() {
  const articles = lireArticles();
  return (
    <>
      <RetourAuxQuestions vers="/" libelle="Accueil" />
      <main className="leaf art">
        <section className="leaf-hero" aria-labelledby="h-top">
          <h1 id="h-top">{TITRE}</h1>
          <p className="lead">{DESCRIPTION}</p>
        </section>
        <ol className="art-liste">
          {articles.map((a) => (
            <li key={a.slug}>
              <Link className="art-carte" href={`/questions/${a.slug}`}>
                <h2>{a.title}</h2>
                <p>{a.description}</p>
              </Link>
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}
