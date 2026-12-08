/**
 * Les fiches qui ont changé de numéro, de l'ancien au nouveau. La 73 (l'indexation des salaires) est devenue la 69 le
 * 08/12/2026 : aucune fiche ne portait ce numéro, et les numéros allaient jusqu'à 73 pour 72 fiches. L'ancienne adresse
 * redirige vers la nouvelle (next.config.ts) ; les réponses et l'ordre gardés sur l'appareil sont renumérotés à leur
 * lecture (lib/reponses.ts, lib/ordre.ts).
 */
export const RENUMEROTEES: Record<number, number> = { 73: 69 };

/** Le numéro d'aujourd'hui d'une fiche, à partir de celui qu'elle a pu porter avant. */
export const nouveauNumero = (numero: number) => RENUMEROTEES[numero] ?? numero;
