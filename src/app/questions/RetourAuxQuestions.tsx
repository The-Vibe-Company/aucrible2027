import Link from "next/link";

/**
 * Le bandeau de retour des articles : le même que BandeauRetour (.strip, .back), sans le compte à rebours, qui lit le
 * jour de la requête. Un article ne lit rien de la requête : il reste entièrement prérendu au build.
 */
export function RetourAuxQuestions({ vers, libelle }: { vers: string; libelle: string }) {
  return (
    <div className="strip">
      <Link className="back" href={vers}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M19 12H6M11 6l-6 6 6 6"
            style={{ fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" }}
          />
        </svg>
        {libelle}
      </Link>
    </div>
  );
}
