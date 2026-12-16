import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { autresArticles, dateDeModification, lireArticles, trouverArticle, type Article } from "@/lib/articles";
import { imageDeLArticle } from "@/lib/image-article";
import { NOM_DU_SITE, SITE } from "@/lib/site";
import { CorpsDeLArticle } from "../CorpsDeLArticle";
import { RetourAuxQuestions } from "../RetourAuxQuestions";
import "../../regles.css";
import "../articles.css";

/** Les libellés du fil d'Ariane, visibles et repris tels quels dans le BreadcrumbList. */
const ACCUEIL = "Accueil";
const QUESTIONS = "Questions";

/**
 * Un article par fichier de content/articles, tous prérendus au build. generateStaticParams lit et valide chaque
 * article (src/lib/articles.ts) : un article invalide fait échouer le build. Une autre adresse répond 404.
 */
export function generateStaticParams() {
  return lireArticles().map((a) => ({ slug: a.slug }));
}

/**
 * Un slug inconnu est rendu en entier avant la réponse (« blocking ») : notFound() part alors avant le premier octet,
 * en vrai 404, au lieu de la coquille de repli en 200 que Cache Components servirait d'abord (son notFound() arriverait
 * après, dans le flux). `dynamicParams = false` n'existe pas avec Cache Components ; cette API « unstable_ » de
 * Next 16.4 est lue par next build. Le proxy (src/proxy.ts) ne couvre que /question/<numéro>.
 */
export const unstable_paramMatching = { slug: "blocking" };

const adresse = (article: Article) => `${SITE}/questions/${article.slug}`;

export async function generateMetadata({ params }: PageProps<"/questions/[slug]">): Promise<Metadata> {
  const article = trouverArticle((await params).slug);
  if (!article) notFound();
  const url = adresse(article);
  return {
    title: { absolute: article.seoTitle },
    description: article.description,
    alternates: { canonical: url },
    // Posé ici, il remplace celui du layout : l'article se laisse indexer, quel que soit le réglage global.
    robots: { index: true, follow: true },
    openGraph: {
      type: "article",
      locale: "fr_FR",
      siteName: NOM_DU_SITE,
      url,
      title: article.seoTitle,
      description: article.description,
      publishedTime: article.datePublished,
      ...(article.dateModified ? { modifiedTime: article.dateModified } : {}),
    },
    // Sans « images » ici : celles d'Open Graph et de Twitter viennent de opengraph-image.tsx (1200 × 630), la question
    // de l'article, qu'une image déclarée par la page remplacerait.
    twitter: { card: "summary_large_image", title: article.seoTitle, description: article.description },
  };
}

/**
 * Les données structurées de l'article, en un seul @graph : l'article, son fil d'Ariane et sa FAQ. Tout vient du
 * frontmatter et de l'adresse ; la FAQ du frontmatter est, mot pour mot, celle que la page montre (vérifié au build).
 */
function donneesStructurees(article: Article) {
  const url = adresse(article);
  const organisation = { "@type": "Organization", "@id": `${SITE}/#organisation`, name: NOM_DU_SITE, url: `${SITE}/` };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: article.title,
        description: article.description,
        datePublished: article.datePublished,
        dateModified: dateDeModification(article),
        inLanguage: "fr-FR",
        mainEntityOfPage: url,
        image: imageDeLArticle(article.slug),
        author: organisation,
        publisher: organisation,
        citation: article.sources.map((s) => s.url),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#ariane`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: ACCUEIL, item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: QUESTIONS, item: `${SITE}/questions` },
          { "@type": "ListItem", position: 3, name: article.title, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: "fr-FR",
        mainEntity: article.faq.map((q) => ({
          "@type": "Question",
          name: q.question,
          acceptedAnswer: { "@type": "Answer", text: q.answer },
        })),
      },
    ],
  };
}

export default async function PageArticle({ params }: PageProps<"/questions/[slug]">) {
  const article = trouverArticle((await params).slug);
  if (!article) notFound();
  const autres = autresArticles(article);
  return (
    <>
      <RetourAuxQuestions vers="/questions" libelle={QUESTIONS} />
      <main className="leaf art">
        <nav className="art-ariane" aria-label="Fil d'Ariane">
          <ol>
            <li>
              <Link href="/">{ACCUEIL}</Link>
            </li>
            <li>
              <Link href="/questions">{QUESTIONS}</Link>
            </li>
            <li aria-current="page">{article.title}</li>
          </ol>
        </nav>
        <article className="art-corps">
          <CorpsDeLArticle article={article} />
        </article>
        {autres.length > 0 && (
          <section className="art-autres" aria-labelledby="h-autres">
            <h2 id="h-autres">D&apos;autres questions en détail</h2>
            <ol className="art-liste">
              {autres.map((a) => (
                <li key={a.slug}>
                  <Link className="art-carte" href={`/questions/${a.slug}`}>
                    <h3>{a.title}</h3>
                    <p>{a.description}</p>
                  </Link>
                </li>
              ))}
            </ol>
            <p>
              <Link href="/questions">Toutes les questions en détail</Link>
            </p>
          </section>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(donneesStructurees(article)).replace(/</g, "\\u003c") }}
        />
      </main>
    </>
  );
}
