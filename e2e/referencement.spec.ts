import { expect, test } from "@playwright/test";

/**
 * Le référencement : robots.txt et le sitemap sont ceux de la production, les pages personnelles disent noindex, les
 * pages publiques donnent leur adresse canonique. Hors production (comme ici), toutes les autres pages disent noindex.
 */

test("robots.txt laisse explorer le site, sauf /api/, et donne le sitemap", async ({ request }) => {
  const texte = await (await request.get("/robots.txt")).text();
  expect(texte).toContain("Allow: /");
  expect(texte).toContain("Disallow: /api/");
  expect(texte).not.toMatch(/Disallow: \/\s*$/m);
  expect(texte).toContain("Sitemap: https://decrypte2027.com/sitemap.xml");
});

test("le sitemap liste les pages publiques et les fiches, sans les pages en noindex", async ({ request }) => {
  const reponse = await request.get("/sitemap.xml");
  expect(reponse.status()).toBe(200);
  const xml = await reponse.text();
  const adresses = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  // L'accueil, avec la barre finale de sa canonique et de son og:url.
  expect(adresses).toContain("https://decrypte2027.com/");
  expect(adresses).not.toContain("https://decrypte2027.com");
  expect(adresses).toContain("https://decrypte2027.com/methode");
  expect(adresses.some((a) => /\/question\/\d+$/.test(a))).toBe(true);
  for (const cachee of ["/resultats", "/carte", "/signaler", "/appareil", "/verrous", "/i", "/video", "/carrousel", "/admin"]) {
    expect(adresses).not.toContain(`https://decrypte2027.com${cachee}`);
  }
  // Chaque adresse a une vraie date, jamais vide.
  expect([...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)]).toHaveLength(adresses.length);
});

test("les résultats de l'appareil disent noindex", async ({ page }) => {
  await page.goto("/resultats");
  await expect(page.locator('head meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("une page publique donne son adresse canonique, son Open Graph et les données du site", async ({ page }) => {
  await page.goto("/methode");
  await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute("href", "https://decrypte2027.com/methode");
  await expect(page.locator('head meta[property="og:url"]')).toHaveAttribute("content", "https://decrypte2027.com/methode");
  await expect(page.locator('head meta[property="og:image"]')).toHaveAttribute("content", "https://decrypte2027.com/apple-icon.png");
  await expect(page.locator('head meta[name="twitter:card"]')).toHaveAttribute("content", "summary");
  const donnees = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
  expect(donnees["@graph"].map((d: { "@type": string }) => d["@type"])).toEqual(["WebSite", "Organization"]);
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
});

test("l'accueil donne une seule canonique et un seul og:url, avec la barre finale des données structurées", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('head link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute("href", "https://decrypte2027.com/");
  await expect(page.locator('meta[property="og:url"]')).toHaveCount(1);
  await expect(page.locator('head meta[property="og:url"]')).toHaveAttribute("content", "https://decrypte2027.com/");
  const donnees = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent()) ?? "{}");
  expect(donnees["@graph"][0].url).toBe("https://decrypte2027.com/");
});
