import { NextResponse, type NextRequest } from "next/server";

/**
 * Les numéros des fiches du contenu, relevés au build par next.config.ts (DECRYPTE_NUMEROS) : le proxy ne lit pas les
 * fichiers, il peut tourner loin du serveur.
 */
const NUMEROS = new Set((process.env.DECRYPTE_NUMEROS ?? "").split(",").filter(Boolean));

/**
 * /question/<numéro> et sa révélation, pour un numéro qu'aucune fiche ne porte : un vrai 404. La page ne peut plus le
 * dire elle-même, son statut part avec le premier octet, avant qu'elle sache si la fiche existe ; les moteurs de
 * recherche gardaient sinon /question/999 en 200.
 */
export function proxy(requete: NextRequest) {
  // Les tests de bout en bout ont leurs propres fiches, numérotées autrement : la page dit elle-même « introuvable ».
  if (process.env.AUCRIBLE_FICHES_DE_TEST || NUMEROS.size === 0) return NextResponse.next();
  const numero = requete.nextUrl.pathname.split("/")[2];
  if (NUMEROS.has(numero)) return NextResponse.next();
  // Une adresse qu'aucune route ne sert : Next y répond par la page introuvable, en 404.
  return NextResponse.rewrite(new URL("/_introuvable", requete.url));
}

export const config = { matcher: ["/question/:numero", "/question/:numero/revelation"] };
