/** Lancé par Playwright, ou directement avec QUESTIONS_INDEX_NODE_TEST=1 node --test e2e/questions-index.spec.ts. */
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { test } from "node:test";
import { promisify } from "node:util";
import { test as testE2E } from "@playwright/test";

const BASE = process.env.LLMS_TXT_BASE_URL ?? "http://localhost:3000";
const SITE = "https://decrypte2027.com";

async function verifierLesDonnees() {
  const { lireArticles } = await import("../src/lib/articles.ts");
  const articles = lireArticles();
  assert.ok(articles.length > 0);

  const reponse = await fetch(`${BASE}/questions`);
  assert.equal(reponse.status, 200);
  const html = await reponse.text();
  const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  const index = scripts.find(([, json]) => json.includes(`${SITE}/questions#page`));
  assert.ok(index, "le script JSON-LD de l'index est présent");
  const json = index[1];
  assert.doesNotMatch(json, /</);

  const donnees = JSON.parse(json);
  assert.doesNotMatch(JSON.stringify(donnees), /[\u2013\u2014]/);
  const liste = donnees["@graph"].find((noeud: { "@type": string }) => noeud["@type"] === "ItemList");
  assert.ok(liste);
  assert.equal(liste.numberOfItems, articles.length);
  assert.deepEqual(liste.itemListElement, articles.map((article, index) => ({
    "@type": "ListItem",
    position: index + 1,
    url: `${SITE}/questions/${article.slug}`,
    name: article.title,
  })));
  return `${articles.length} articles, ${liste.itemListElement.length} ListItems`;
}

const NOM_DU_TEST = "/questions : les données structurées suivent l'ordre des articles affichés";

if (process.env.QUESTIONS_INDEX_NODE_TEST === "1") {
  test(NOM_DU_TEST, async (t) => t.diagnostic(await verifierLesDonnees()));
} else {
  testE2E(NOM_DU_TEST, async ({ baseURL }, testInfo) => {
    const { stdout } = await promisify(execFile)(process.execPath, ["--test", testInfo.file], {
      env: { ...process.env, QUESTIONS_INDEX_NODE_TEST: "1", LLMS_TXT_BASE_URL: baseURL },
    });
    await testInfo.attach("node:test", { body: stdout, contentType: "text/plain" });
  });
}
