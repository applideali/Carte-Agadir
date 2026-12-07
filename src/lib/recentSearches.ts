/**
 * Recherches recentes (section "Recents" de la recherche T2, go d'Ali du 7 dec 2026).
 * Stockees sur l'appareil, sans compte, comme les favoris. Un choix de suggestion
 * (lieu ou categorie) est garde ; la saisie seule n'est jamais enregistree.
 */
export interface Recent {
  kind: "place" | "category"
  id: string
  label: string
}

export const MAX_RECENTS = 5

export function pushRecent(list: readonly Recent[], item: Recent): Recent[] {
  if (!item.label.trim()) return [...list]
  const rest = list.filter((r) => !(r.kind === item.kind && r.id === item.id))
  return [item, ...rest].slice(0, MAX_RECENTS)
}

const KEY = "agadir.recherches.v1"

export function readRecents(): Recent[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]")
    return Array.isArray(v) ? v.filter((r) => r && (r.kind === "place" || r.kind === "category") && typeof r.id === "string" && typeof r.label === "string") : []
  } catch {
    return []
  }
}

export function addRecent(item: Recent): Recent[] {
  const next = pushRecent(readRecents(), item)
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* stockage indisponible : les recents ne sont pas gardes */
  }
  return next
}
