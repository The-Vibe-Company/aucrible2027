import { expect, test } from "@playwright/test";

/**
 * Les articles (content/articles, servis à /questions/<slug>) : la page répond, un slug inconnu répond 404, un seul H1,
 * la canonique, les données structurées (Article, BreadcrumbList, FAQPage) et leur FAQ identique au bloc visible, le
 * lien vers la fiche, le sitemap, et aucun tiret demi-cadratin ni cadratin dans le titre, les meta et le JSON-LD.
 */

const ARTICLE = "/questions/loi-sru";
const TITRE = "Que faire de l'obligation de 25 % de logements sociaux par commune (loi SRU) ?";
const TIRETS_LONGS = /[–—]/;

type Noeud = { "@type": string; [cle: string]: unknown };
type Question = { name: string; acceptedAnswer: { text: string } };

test("l'article répond 200, un slug inconnu 404", async ({ request }) => {
  expect((await request.get(ARTICLE)).status()).toBe(200);
  expect((await request.get("/questions/inconnu")).status()).toBe(404);
  expect((await request.get("/questions")).status()).toBe(200);
});

test("l'article a un seul H1, égal à son titre, et sa canonique", async ({ page }) => {
  await page.goto(ARTICLE);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveText(TITRE);
  await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute("href", `https://decrypte2027.com${ARTICLE}`);
  await expect(page.locator('head meta[name="robots"]')).toHaveAttribute("content", "index, follow");
  await expect(page.locator('head meta[property="og:type"]')).toHaveAttribute("content", "article");
});

test("le JSON-LD de l'article se parse, et sa FAQ est celle que la page montre", async ({ page }) => {
  await page.goto(ARTICLE);
  const scripts = await page.locator('script[type="application/ld+json"]').allTextContents();
  const graphes = scripts.map((s) => JSON.parse(s) as { "@graph": Noeud[] });
  const article = graphes.find((g) => g["@graph"].some((n) => n["@type"] === "Article"));
  expect(article).toBeDefined();
  const types = article!["@graph"].map((n) => n["@type"]);
  expect(types).toEqual(expect.arrayContaining(["Article", "BreadcrumbList", "FAQPage"]));

  const faq = article!["@graph"].find((n) => n["@type"] === "FAQPage")!.mainEntity as Question[];
  const section = page.locator("section", { has: page.locator("h2", { hasText: "Questions fréquentes" }) });
  const h3 = (await section.locator("h3").allTextContents()).map((t) => t.trim());
  expect(h3.length).toBeGreaterThan(0);
  expect(faq.map((q) => q.name)).toEqual(h3);
  // Les réponses aussi : le texte visible sous chaque question.
  const reponses = await section.locator(".art-bloc").evaluateAll((blocs) =>
    blocs.map((b) => [...b.children].filter((e) => e.tagName !== "H3").map((e) => e.textContent?.trim() ?? "").join(" ")),
  );
  expect(faq.map((q) => q.acceptedAnswer.text)).toEqual(reponses);

  const ariane = article!["@graph"].find((n) => n["@type"] === "BreadcrumbList")!.itemListElement as { name: string }[];
  expect(ariane.map((e) => e.name)).toEqual(["Accueil", "Questions", TITRE]);
  await expect(page.locator('nav[aria-label="Fil d\'Ariane"] li')).toHaveText(["Accueil", "Questions", TITRE]);
});

test("le lien vers la fiche est là, et la fiche répond 200", async ({ page, request }) => {
  await page.goto(ARTICLE);
  const lien = page.locator('main a[href="/question/8"]');
  await expect(lien).toHaveCount(1);
  await expect(lien).toContainText("Réponds à cette question dans Décrypte 2027");
  expect((await request.get("/question/8")).status()).toBe(200);
});

test("le sitemap contient l'article et l'index des articles", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const adresses = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(adresses).toContain(`https://decrypte2027.com${ARTICLE}`);
  expect(adresses).toContain("https://decrypte2027.com/questions");
});

test("aucun tiret demi-cadratin ni cadratin dans le titre, les meta et le JSON-LD de l'article", async ({ page }) => {
  await page.goto(ARTICLE);
  expect(await page.title()).not.toMatch(TIRETS_LONGS);
  const meta = await page.locator("head meta").evaluateAll((m) => m.map((e) => e.getAttribute("content") ?? ""));
  expect(meta.filter((c) => TIRETS_LONGS.test(c))).toEqual([]);
  const jsonLd = (await page.locator('script[type="application/ld+json"]').allTextContents()).join("\n");
  expect(jsonLd).not.toMatch(TIRETS_LONGS);
});
