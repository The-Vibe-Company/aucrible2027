import type { Article } from "./articles";

/**
 * Les autres articles proposés en bas d'un article, sans rien de lu dans le navigateur. Les articles sont rangés dans
 * l'ordre des fiches (numéro de fiche, puis slug, comme l'index /questions), lu en cercle : on part de l'article qui
 * suit l'article courant, et après le dernier on reprend au premier, sans jamais revenir à l'article courant. Dans cet
 * ordre, d'abord ceux dont la fiche a le même thème, puis les autres ; n au plus, sans doublon. Chaque article est
 * ainsi proposé par ceux qui le précèdent, et pas seulement les premières fiches. Ni hasard ni mise en avant : le même
 * HTML à chaque build ; la liste reçue n'est pas modifiée. `themes` donne le thème de chaque fiche, par numéro.
 */
export function choisirAutresArticles(article: Article, articles: Article[], themes: ReadonlyMap<number, string>, n = 3): Article[] {
  const theme = themes.get(article.ficheNumero);
  const ordre = [...articles].sort((a, b) => a.ficheNumero - b.ficheNumero || a.slug.localeCompare(b.slug));
  const position = ordre.findIndex((a) => a.slug === article.slug);
  // Le cercle commence juste après l'article courant (au début s'il n'est pas dans la liste).
  const cercle = [...ordre.slice(position + 1), ...ordre.slice(0, position + 1)];
  const vus = new Set<string>([article.slug]);
  const autres: Article[] = [];
  for (const a of cercle) {
    if (vus.has(a.slug)) continue;
    vus.add(a.slug);
    autres.push(a);
  }
  const memeTheme = (a: Article) => theme !== undefined && themes.get(a.ficheNumero) === theme;
  return [...autres.filter(memeTheme), ...autres.filter((a) => !memeTheme(a))].slice(0, Math.max(0, n));
}
