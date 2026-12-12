/**
 * Les images de partage des articles (opengraph-image.tsx), lues dans le résultat de `pnpm build` (sans serveur) :
 *   pnpm build && node --test "src/app/questions/?slug?/image-de-partage.test.ts"
 * (node --test lit son argument comme un motif : « [slug] » y serait une classe de caractères, d'où « ?slug? »).
 * next build prérend une image par article dans .next/server/app/questions/<slug>/opengraph-image.body. Sans build,
 * le test est sauté, avec un message qui le dit.
 */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

const RACINE = process.cwd();
const PRERENDU = path.join(RACINE, ".next", "server", "app", "questions");
const SLUGS = readdirSync(path.join(RACINE, "content", "articles"))
  .filter((f) => f.endsWith(".mdx"))
  .map((f) => path.basename(f, ".mdx"));
const SIGNATURE_PNG = Buffer.from("89504e470d0a1a0a", "hex");

const sansBuild = existsSync(PRERENDU) ? false : "pas de build : lancer `pnpm build` d'abord (.next/server/app/questions absent)";

test("chaque article a son image de partage prérendue : un PNG de 1200 × 630", { skip: sansBuild }, () => {
  assert.ok(SLUGS.includes("taxe-zucman"), "l'article taxe-zucman existe");
  for (const slug of SLUGS) {
    const fichier = path.join(PRERENDU, slug, "opengraph-image.body");
    assert.ok(existsSync(fichier), `${slug} : image prérendue absente (${path.relative(RACINE, fichier)})`);
    const png = readFileSync(fichier);
    assert.ok(png.subarray(0, 8).equals(SIGNATURE_PNG), `${slug} : signature PNG`);
    assert.equal(png.toString("ascii", 12, 16), "IHDR", `${slug} : le premier bloc est IHDR`);
    assert.equal(png.readUInt32BE(16), 1200, `${slug} : largeur`);
    assert.equal(png.readUInt32BE(20), 630, `${slug} : hauteur`);

    const meta = JSON.parse(readFileSync(path.join(PRERENDU, slug, "opengraph-image.meta"), "utf8")) as { headers?: Record<string, string> };
    assert.equal(meta.headers?.["content-type"], "image/png", `${slug} : servie en image/png`);
  }
});
