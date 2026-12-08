import { melanger, tirerGraine } from "@/lib/melange";
import { nouveauNumero } from "@/lib/renumerotation";

/**
 * L'ordre des questions de cet appareil (SPEC.md, « Boucle principale ») : tiré au hasard la première fois, puis
 * gardé dans le stockage local du navigateur. Une question qui arrive ensuite est tirée à son tour, à la suite.
 */
const CLE = "aucrible:ordre";

/**
 * L'ordre gardé, complété des questions qu'il ne connaît pas encore (une chaîne stable entre deux lectures). Sans
 * stockage utilisable, l'ordre des numéros, pour que la page s'affiche quand même.
 */
export function lireOrdre(numeros: number[]): string {
  try {
    const lu: number[] = JSON.parse(localStorage.getItem(CLE) ?? "[]");
    // Une fiche renumérotée (lib/renumerotation.ts) garde sa place, sous son nouveau numéro.
    const garde = [...new Set(lu.map(nouveauNumero))];
    const renumerote = garde.length !== lu.length || garde.some((n, i) => n !== lu[i]);
    const nouveaux = numeros.filter((n) => !garde.includes(n));
    if (nouveaux.length > 0 || renumerote) localStorage.setItem(CLE, JSON.stringify([...garde, ...melanger(nouveaux, tirerGraine())]));
    return localStorage.getItem(CLE) ?? JSON.stringify(numeros);
  } catch {
    return JSON.stringify(numeros);
  }
}

/** Oublie l'ordre de l'appareil, pour recommencer le questionnaire : la prochaine lecture en tire un nouveau. */
export function oublierLOrdre() {
  localStorage.removeItem(CLE);
}

/** La prochaine question sans réponse, dans l'ordre de l'appareil, ou undefined s'il n'en reste aucune. */
export function prochaineQuestion(ordre: string, numeros: number[], repondues: number[]): number | undefined {
  return (JSON.parse(ordre) as number[]).find((n) => numeros.includes(n) && !repondues.includes(n));
}

/**
 * Répondre thème par thème (choisi dans la jauge des questions) : la prochaine question sans réponse du `theme`, et
 * `dansLeTheme` ; quand le thème n'en a plus, ou sans thème, la prochaine de toutes.
 */
export function prochaineQuestionDuTheme(
  ordre: string,
  questions: { numero: number; theme: string }[],
  repondues: number[],
  theme: string | null,
): { numero: number | undefined; dansLeTheme: boolean } {
  const duTheme = theme ? prochaineQuestion(ordre, questions.filter((q) => q.theme === theme).map((q) => q.numero), repondues) : undefined;
  if (duTheme !== undefined) return { numero: duTheme, dansLeTheme: true };
  return { numero: prochaineQuestion(ordre, questions.map((q) => q.numero), repondues), dansLeTheme: false };
}
