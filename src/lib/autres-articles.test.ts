/**
 * Le choix des autres articles en bas d'un article (src/lib/autres-articles.ts), sans serveur :
 *   node --test src/lib/autres-articles.test.ts
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Article } from "./articles";
import { choisirAutresArticles } from "./autres-articles.ts";

const article = (slug: string, ficheNumero: number): Article =>
  ({ slug, title: slug, seoTitle: slug, description: slug, ficheId: `${ficheNumero}`, ficheNumero, datePublished: "2026-01-01", sources: [], faq: [], corps: "" });

// Données dans le désordre : l'ordre des fiches doit venir du choix, pas de l'entrée.
const articles = [article("e", 39), article("a", 6), article("d", 18), article("b", 8), article("c", 11), article("f", 36)];
const themes = new Map([
  [6, "sante"],
  [8, "logement"],
  [11, "sante"],
  [18, "education"],
  [36, "immigration"],
  [39, "sante"],
]);
const slugs = (liste: Article[]) => liste.map((a) => a.slug);

test("l'article courant n'est jamais proposé", () => {
  for (const courant of articles) {
    assert.ok(!slugs(choisirAutresArticles(courant, articles, themes)).includes(courant.slug), courant.slug);
  }
});

test("trois au plus", () => {
  for (const courant of articles) assert.equal(choisirAutresArticles(courant, articles, themes).length, 3);
  assert.equal(choisirAutresArticles(articles[0], articles.slice(0, 3), themes).length, 2);
});

test("le même thème d'abord, puis l'ordre des fiches", () => {
  // « e » (39, sante) : les deux autres sante (6, 11) dans l'ordre des fiches, puis la première autre fiche (8).
  assert.deepEqual(slugs(choisirAutresArticles(articles[0], articles, themes)), ["a", "c", "b"]);
  // « b » (8, logement), seul de son thème : l'ordre des fiches.
  assert.deepEqual(slugs(choisirAutresArticles(articles[3], articles, themes)), ["a", "c", "d"]);
  // Un thème inconnu : l'ordre des fiches seulement.
  assert.deepEqual(slugs(choisirAutresArticles(articles[3], articles, new Map())), ["a", "c", "d"]);
});

test("le même résultat à chaque appel, sans toucher à la liste reçue", () => {
  const avant = slugs(articles);
  const premier = choisirAutresArticles(articles[2], articles, themes);
  const second = choisirAutresArticles(articles[2], articles, themes);
  assert.deepEqual(slugs(premier), slugs(second));
  assert.deepEqual(slugs(articles), avant);
});

test("aucun quand l'article est seul", () => {
  assert.deepEqual(choisirAutresArticles(articles[0], [articles[0]], themes), []);
});
