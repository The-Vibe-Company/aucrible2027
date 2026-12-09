import type { Article } from "./articles";

/**
 * Les autres articles proposés en bas d'un article, sans rien de lu dans le navigateur : d'abord ceux dont la fiche a
 * le même thème, puis les autres ; dans chaque groupe, l'ordre des fiches (comme l'index /questions). Ni hasard ni
 * mise en avant : le même HTML à chaque build. `themes` donne le thème de chaque fiche, par numéro.
 */
export function choisirAutresArticles(article: Article, articles: Article[], themes: ReadonlyMap<number, string>, n = 3): Article[] {
  const theme = themes.get(article.ficheNumero);
  const autres = articles
    .filter((a) => a.slug !== article.slug)
    .sort((a, b) => a.ficheNumero - b.ficheNumero || a.slug.localeCompare(b.slug));
  const memeTheme = (a: Article) => theme !== undefined && themes.get(a.ficheNumero) === theme;
  return [...autres.filter(memeTheme), ...autres.filter((a) => !memeTheme(a))].slice(0, Math.max(0, n));
}
