/**
 * Le choix des autres articles en bas d'un article (src/lib/autres-articles.ts), sans serveur :
 *   node --test src/lib/autres-articles.test.ts
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { parse } from "yaml";
import type { Article } from "./articles";
import { choisirAutresArticles } from "./autres-articles.ts";

const article = (slug: string, ficheNumero: number): Article =>
  ({ slug, title: slug, seoTitle: slug, description: slug, ficheId: `${ficheNumero}`, ficheNumero, datePublished: "2026-01-01", sources: [], faq: [], corps: "" });

// Données dans le désordre : l'ordre des fiches doit venir du choix, pas de l'entrée.
// Ordre des fiches : a (6), b (8), c (11), d (18), f (36), e (39).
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
const parSlug = (slug: string) => articles.find((a) => a.slug === slug)!;

/** Combien de fois chaque article est proposé quand le choix s'applique à tous les articles. */
function liensEntrants(liste: Article[], themesDesFiches: ReadonlyMap<number, string>): Map<string, number> {
  const compte = new Map(liste.map((a) => [a.slug, 0]));
  for (const courant of liste) {
    const choisis = choisirAutresArticles(courant, liste, themesDesFiches);
    assert.ok(!slugs(choisis).includes(courant.slug), `${courant.slug} se cite lui-même`);
    for (const a of choisis) compte.set(a.slug, compte.get(a.slug)! + 1);
  }
  return compte;
}

test("l'article courant n'est jamais proposé", () => {
  for (const courant of articles) {
    assert.ok(!slugs(choisirAutresArticles(courant, articles, themes)).includes(courant.slug), courant.slug);
  }
});

test("trois au plus, sans doublon", () => {
  for (const courant of articles) {
    const choisis = slugs(choisirAutresArticles(courant, articles, themes));
    assert.equal(choisis.length, 3);
    assert.equal(new Set(choisis).size, choisis.length, courant.slug);
  }
  assert.equal(choisirAutresArticles(articles[0], articles.slice(0, 3), themes).length, 2);
  assert.equal(choisirAutresArticles(articles[0], articles, themes, 10).length, 5);
});

test("l'ordre des fiches en cercle, à partir de l'article qui suit", () => {
  const sansTheme = new Map<number, string>();
  assert.deepEqual(slugs(choisirAutresArticles(parSlug("a"), articles, sansTheme)), ["b", "c", "d"]);
  assert.deepEqual(slugs(choisirAutresArticles(parSlug("d"), articles, sansTheme)), ["f", "e", "a"]);
  // Après la dernière fiche, on reprend à la première.
  assert.deepEqual(slugs(choisirAutresArticles(parSlug("f"), articles, sansTheme)), ["e", "a", "b"]);
  assert.deepEqual(slugs(choisirAutresArticles(parSlug("e"), articles, sansTheme)), ["a", "b", "c"]);
  // « b » (8, logement), seul de son thème : les fiches qui le suivent.
  assert.deepEqual(slugs(choisirAutresArticles(parSlug("b"), articles, themes)), ["c", "d", "f"]);
});

test("le même thème d'abord, dans l'ordre en cercle, puis les autres", () => {
  // « a » (6, sante) : les autres sante après lui (11, 39), puis la fiche qui le suit (8).
  assert.deepEqual(slugs(choisirAutresArticles(parSlug("a"), articles, themes)), ["c", "e", "b"]);
  // « c » (11, sante) : 39, puis 6 en reprenant au début, puis la fiche qui le suit (18).
  assert.deepEqual(slugs(choisirAutresArticles(parSlug("c"), articles, themes)), ["e", "a", "d"]);
  // « e » (39, sante), la dernière fiche : 6 et 11 en reprenant au début, puis 8.
  assert.deepEqual(slugs(choisirAutresArticles(parSlug("e"), articles, themes)), ["a", "c", "b"]);
});

test("le même résultat à chaque appel, sans toucher à la liste reçue", () => {
  const avant = slugs(articles);
  for (const courant of articles) {
    const premier = choisirAutresArticles(courant, articles, themes);
    const second = choisirAutresArticles(courant, articles, themes);
    assert.deepEqual(slugs(premier), slugs(second));
  }
  assert.deepEqual(slugs(articles), avant);
});

test("aucun quand l'article est seul", () => {
  assert.deepEqual(choisirAutresArticles(articles[0], [articles[0]], themes), []);
});

test("dès 4 articles de thèmes différents, chacun est proposé au moins 3 fois", () => {
  // Comme les articles publiés : un thème chacun. Le cercle donne alors exactement 3 liens entrants à chacun.
  for (let taille = 4; taille <= 10; taille++) {
    const liste = Array.from({ length: taille }, (_, i) => article(`art-${taille - i}`, (taille - i) * 3));
    const themesDistincts = new Map(liste.map((a) => [a.ficheNumero, `theme-${a.ficheNumero}`]));
    for (const [slug, entrants] of liensEntrants(liste, themesDistincts)) assert.ok(entrants >= 3, `${taille} articles : ${slug} reçoit ${entrants} liens`);
  }
});

/**
 * Les vrais articles, lus comme src/lib/articles.ts (frontmatter YAML de content/articles/*.mdx) et le thème de leur
 * fiche (content/questions/<ficheId>.yaml), sans importer articles.ts, que node --test ne charge pas.
 */
function lireLesVraisArticles(): { articles: Article[]; themes: Map<number, string> } {
  const racine = path.join(import.meta.dirname, "..", "..", "content");
  const dossier = path.join(racine, "articles");
  const vrais = readdirSync(dossier)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => {
      const morceaux = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(readFileSync(path.join(dossier, f), "utf8"));
      assert.ok(morceaux, `${f} : frontmatter absent`);
      return parse(morceaux[1]) as Article;
    });
  const themesReels = new Map<number, string>();
  for (const a of vrais) {
    const fiche = parse(readFileSync(path.join(racine, "questions", `${a.ficheId}.yaml`), "utf8")) as { numero: number; theme: string };
    themesReels.set(fiche.numero, fiche.theme);
  }
  return { articles: vrais, themes: themesReels };
}

test("les vrais articles : chacun est proposé au moins 3 fois, aucun ne se cite, toujours pareil", () => {
  const reels = lireLesVraisArticles();
  assert.ok(reels.articles.length >= 4, `${reels.articles.length} articles seulement`);
  for (const [slug, entrants] of liensEntrants(reels.articles, reels.themes)) assert.ok(entrants >= 3, `${slug} reçoit ${entrants} liens`);
  for (const courant of reels.articles) {
    assert.deepEqual(slugs(choisirAutresArticles(courant, reels.articles, reels.themes)), slugs(choisirAutresArticles(courant, reels.articles, reels.themes)));
  }
});
