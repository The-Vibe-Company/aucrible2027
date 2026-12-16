import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { imageDeLArticle } from "./image-article.ts";

const slugs = readdirSync(path.join(process.cwd(), "content", "articles"))
  .filter((fichier) => fichier.endsWith(".mdx"))
  .map((fichier) => path.basename(fichier, ".mdx"));

test("chaque article publié déclare son image Open Graph en ImageObject 1200 × 630", () => {
  assert.ok(slugs.length > 0);
  for (const slug of slugs) {
    const image = imageDeLArticle(slug);
    assert.equal(image["@type"], "ImageObject", slug);
    assert.ok(image.url.endsWith(`/questions/${slug}/opengraph-image`), slug);
    assert.ok(image.width >= 1200, slug);
    assert.equal(image.height, 630, slug);
  }
});
