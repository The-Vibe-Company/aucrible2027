import { SITE } from "./site.ts";

export function imageDeLArticle(slug: string) {
  return {
    "@type": "ImageObject",
    url: `${SITE}/questions/${slug}/opengraph-image`,
    width: 1200,
    height: 630,
  };
}
