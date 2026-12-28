/**
 * Les données structurées des fiches candidat (src/lib/donnees-candidat.ts), sans serveur :
 *   node --test src/lib/donnees-candidat.test.ts
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { parse } from "yaml";
import type { Candidat } from "./contenu";
import { donneesStructureesDuCandidat } from "./donnees-candidat.ts";
import { adresseDeLaPage, SITE } from "./site.ts";

const candidats = parse(readFileSync(path.join(import.meta.dirname, "..", "..", "content", "candidats.yaml"), "utf8")) as Candidat[];

/** Le JSON-LD tel que la page l'écrit dans son <script>, relu. */
function relire(candidat: Parameters<typeof donneesStructureesDuCandidat>[0]) {
  const json = JSON.stringify(donneesStructureesDuCandidat(candidat)).replace(/</g, "\\u003c");
  assert.doesNotMatch(json, /</, candidat.id);
  return JSON.parse(json);
}

test("chaque candidat, retirés compris : ProfilePage, Person et BreadcrumbList, sans aucune autre clé", () => {
  assert.ok(candidats.length > 0);
  for (const candidat of candidats) {
    // La même adresse que la canonique de la page.
    const url = `${SITE}${adresseDeLaPage(`/candidat/${candidat.id}`).alternates?.canonical}`;
    // deepEqual strict : une clé de trop ou en moins, à n'importe quel niveau, fait échouer le test.
    assert.deepEqual(
      relire(candidat),
      {
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "ProfilePage", "@id": `${url}#page`, url, inLanguage: "fr-FR", mainEntity: { "@id": `${url}#personne` } },
          {
            "@type": "Person",
            "@id": `${url}#personne`,
            name: candidat.nom,
            url,
            ...(candidat.parti?.trim() ? { memberOf: { "@type": "Organization", name: candidat.parti } } : {}),
          },
          {
            "@type": "BreadcrumbList",
            "@id": `${url}#ariane`,
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Accueil", item: `${SITE}/` },
              { "@type": "ListItem", position: 2, name: candidat.nom, item: url },
            ],
          },
        ],
      },
      candidat.id,
    );
  }
});

test("memberOf manque quand le parti est absent ou vide", () => {
  for (const parti of [undefined, "", "  "]) {
    const personne = relire({ id: "x", nom: "X", parti })["@graph"][1];
    assert.deepEqual(Object.keys(personne), ["@type", "@id", "name", "url"]);
  }
});
