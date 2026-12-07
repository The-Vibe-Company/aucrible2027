import type { Metadata } from "next";
import { Importer } from "@/components/Importer";
import { NE_PAS_INDEXER } from "@/lib/site";
import "@/app/appareil/appareil.css";

/** L'arrivée d'un transfert de réponses : rien à indexer. */
export const metadata: Metadata = { robots: NE_PAS_INDEXER };

/** L'adresse d'un transfert (`/i#…`) : les réponses sont après le #, que le serveur ne reçoit jamais. */
export default function PageImport() {
  return <Importer />;
}
