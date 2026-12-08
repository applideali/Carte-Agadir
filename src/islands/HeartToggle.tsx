import { Star } from "lucide-react"

/** Coeur unique de l'application (AC-14) : icone seule, utilisee par la barre, la liste et la fiche. DRY. */
export function HeartIcon({ on = false, size = 22 }: { on?: boolean; size?: number }) {
  return <Star className="ag-fav-star" size={size} aria-hidden="true" fill={on ? "currentColor" : "none"} />
}

/** Bouton coeur presentatif : l'etat vient de l'appelant, aucun acces au stockage ici. */
export default function HeartToggle({ on, onToggle, keep, kept, className, size }: { on: boolean; onToggle: () => void; keep: string; kept: string; className: string; size?: number }) {
  return (
    <button type="button" className={className} aria-pressed={on} aria-label={on ? kept : keep} onClick={onToggle}>
      <HeartIcon on={on} size={size} />
    </button>
  )
}
