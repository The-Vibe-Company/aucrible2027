import type { Article } from "./articles";

function equilibrer(ordre: Article[], memeTheme: (source: Article, cible: Article) => boolean): Article[][] {
  // Les trois prédécesseurs de chaque article le proposent, y compris au retour en début de liste.
  const choix = ordre.map((_, i) => [1, 2, 3].map((decalage) => ordre[(i + decalage) % ordre.length]));
  let echange: boolean;
  do {
    echange = false;
    for (const [i, source] of ordre.entries()) {
      for (let j = i + 1; j < ordre.length; j++) {
        const autreSource = ordre[j];
        const premiers = choix[i];
        const seconds = choix[j];
        for (let k = premiers.length - 1; k >= 0; k--) {
          for (let l = seconds.length - 1; l >= 0; l--) {
            const a = premiers[k];
            const b = seconds[l];
            if (source === b || autreSource === a || premiers.includes(b) || seconds.includes(a)) continue;

            const avant = Number(memeTheme(source, a)) + Number(memeTheme(autreSource, b));
            const apres = Number(memeTheme(source, b)) + Number(memeTheme(autreSource, a));
            if (apres <= avant) continue;

            // Les mêmes cibles gardent chacune un lien entrant. Le nombre de liens de même thème
            // augmente strictement à chaque échange et est borné par le nombre total de liens.
            premiers[k] = b;
            seconds[l] = a;
            echange = true;
          }
        }
      }
    }
  } while (echange);
  return choix;
}

/**
 * Les trois autres articles proposés en bas d'un article, dans l'ordre circulaire des fiches (numéro, puis slug).
 * Les échanges de cibles préservent les trois liens entrants par article tout en favorisant le même thème.
 * À l'affichage, les cartes de même thème passent en premier. La liste reçue n'est pas modifiée.
 */
export function choisirAutresArticles(article: Article, articles: Article[], themes: ReadonlyMap<number, string>, n = 3): Article[] {
  const tries = [...articles].sort((a, b) => a.ficheNumero - b.ficheNumero || a.slug.localeCompare(b.slug));
  const vus = new Set<string>();
  const ordre = tries.filter((a) => {
    if (vus.has(a.slug)) return false;
    vus.add(a.slug);
    return true;
  });
  const position = ordre.findIndex((a) => a.slug === article.slug);
  const cercle = position === -1 ? ordre : [...ordre.slice(position + 1), ...ordre.slice(0, position)];
  const memeTheme = (source: Article, cible: Article) => {
    const theme = themes.get(source.ficheNumero);
    return theme !== undefined && themes.get(cible.ficheNumero) === theme;
  };
  let retenus = cercle;
  if (n === 3 && ordre.length >= 4 && position !== -1) {
    const cibles = equilibrer(ordre, memeTheme)[position];
    retenus = cercle.filter((a) => cibles.includes(a));
  }
  const duMemeTheme = (a: Article) => memeTheme(article, a);
  return [...retenus.filter(duMemeTheme), ...retenus.filter((a) => !duMemeTheme(a))].slice(0, Math.max(0, n));
}
