import { t } from "../i18n"
import type { Lang } from "../domain/types"
import type { FicheView } from "../usecases/places"

/** Texte du statut de la fiche (ouvert/ferme + note), compose ici, pas dans la page. Rien si inconnu. */
export function statusLine(fiche: Pick<FicheView, "statusKind" | "statusNote">, lang: Lang): string | null {
  if (fiche.statusKind === "open") return [t(lang, "statusOpen"), fiche.statusNote].filter(Boolean).join(" · ")
  if (fiche.statusKind === "closed") return t(lang, "statusClosed")
  return null
}
