/**
 * /llms.txt, lu sur un serveur qui tourne (`pnpm build && pnpm start`, ou `pnpm dev`) :
 *   node --test src/app/llms.txt/route.test.ts
 * L'adresse du serveur : LLMS_TXT_BASE_URL, http://localhost:3000 par défaut. Les fiches publiées sont celles du
 * sitemap du même serveur, que les mêmes lecteurs produisent.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

const BASE = process.env.LLMS_TXT_BASE_URL ?? "http://localhost:3000";
const SITE = "https://decrypte2027.com";

test("/llms.txt : l'index des pages publiques, sans rien de personnel ni de non publié", async () => {
  const reponse = await fetch(`${BASE}/llms.txt`);
  assert.equal(reponse.status, 200);
  assert.match(reponse.headers.get("content-type") ?? "", /^text\/plain/);

  const texte = await reponse.text();
  assert.ok(texte.startsWith("# Décrypte 2027"), "commence par « # Décrypte 2027 »");

  // Chaque fiche publiée, celles du sitemap, et aucune autre.
  const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
  const publiees = [...sitemap.matchAll(/<loc>https:\/\/decrypte2027\.com\/question\/(\d+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(publiees.length > 0, "le sitemap a des fiches publiées");
  for (const numero of publiees) assert.ok(texte.includes(`](${SITE}/question/${numero})`), `la fiche ${numero} y est`);
  const fiches = [...texte.matchAll(/\]\(https:\/\/decrypte2027\.com\/question\/(\d+)\)/g)].map((m) => m[1]);
  assert.deepEqual(fiches, [...publiees].sort((a, b) => Number(a) - Number(b)), "les fiches publiées seulement, par numéro");

  assert.ok(texte.includes(`](${SITE}/questions/loi-sru)`), "l'article loi-sru y est");

  // Les pages fixes, dans l'ordre du sitemap ; /rattrapage y est, comme dans le sitemap.
  const pagesFixes = ["/", "/presentation", "/questionnaire", "/rattrapage", "/methode", "/a-propos"];
  const pagesDuTexte = [...texte.matchAll(/\]\(https:\/\/decrypte2027\.com(\/[a-z-]*)\)/g)].map((m) => m[1]);
  assert.deepEqual(pagesDuTexte.filter((p) => pagesFixes.includes(p)), pagesFixes, "les pages fixes, dans l'ordre du sitemap");

  // Les candidats par nom de famille (le dernier mot du nom), départagés par le nom complet.
  const nomDeFamille = (nom: string) => nom.trim().split(/\s+/).at(-1) ?? nom;
  const candidats = [...texte.matchAll(/^- \[([^\]]+)\]\(https:\/\/decrypte2027\.com\/candidat\/[^)]+\)$/gm)].map((m) => m[1]);
  assert.ok(candidats.length > 0, "les candidats y sont");
  const tries = [...candidats].sort((a, b) => nomDeFamille(a).localeCompare(nomDeFamille(b), "fr") || a.localeCompare(b, "fr"));
  assert.deepEqual(candidats, tries, "les candidats par nom de famille");

  assert.ok(!texte.includes("/resultats"), "pas de /resultats");
  assert.ok(!texte.includes("/admin"), "pas de /admin");
  assert.ok(!texte.includes("—"), "pas de tiret cadratin");
  assert.ok(!texte.includes("–"), "pas de tiret demi-cadratin");
});
