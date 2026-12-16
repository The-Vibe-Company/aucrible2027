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
    assert.equal(choisis.length, 3, courant.slug);
    assert.equal(new Set(slugs(choisis)).size, 3, courant.slug);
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

test("un échange équilibré favorise le même thème, affiché en premier", () => {
  const themesPartages = new Map([[6, "sante"], [36, "sante"]]);
  // « a » obtient « f » en échangeant « b » avec « c ».
  assert.deepEqual(slugs(choisirAutresArticles(parSlug("a"), articles, themesPartages)), ["f", "c", "d"]);
  assert.deepEqual(slugs(choisirAutresArticles(parSlug("c"), articles, themesPartages)), ["d", "e", "b"]);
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

test("plusieurs articles du même thème : trois liens entrants pour chacun", () => {
  const liste = Array.from({ length: 8 }, (_, i) => article(`art-${i}`, i));
  const groupes = ["sante", "logement", "education", "sante", "logement", "education", "sante", "logement"];
  const repartition = new Map(liste.map((a, i) => [a.ficheNumero, groupes[i]]));
  assert.deepEqual([...liensEntrants(liste, repartition).values()], Array(8).fill(3));
});

test("de 4 à 30 articles : toujours trois liens entrants, quelle que soit la répartition des thèmes testée", () => {
  let graine = 2027;
  const prochain = () => {
    graine = (Math.imul(graine, 1664525) + 1013904223) >>> 0;
    return graine >>> 16;
  };
  for (let taille = 4; taille <= 30; taille++) {
    // Deux articles par fiche et une entrée inversée éprouvent aussi le tri par slug.
    const liste = Array.from({ length: taille }, (_, i) => article(`art-${i}`, Math.floor(i / 2))).reverse();
    const fiches = [...new Set(liste.map((a) => a.ficheNumero))];
    const repartitions = [
      new Map<number, string>(),
      new Map(fiches.map((numero) => [numero, `theme-${numero}`])),
      new Map(fiches.map((numero) => [numero, "theme-commun"])),
      ...Array.from({ length: 20 }, (_, i) =>
        new Map(fiches.map((numero) => [numero, `theme-${prochain() % (2 + i % 7)}`])),
      ),
    ];
    for (const [i, repartition] of repartitions.entries()) {
      for (const [slug, entrants] of liensEntrants(liste, repartition)) {
        assert.equal(entrants, 3, `${taille} articles, répartition ${i} : ${slug}`);
      }
    }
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
