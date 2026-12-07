import { formatDistance } from "../lib/format"
import type { MapLabels, MapPlace } from "../lib/mapContract"
import HeartToggle from "./HeartToggle"
import PlaceName from "./PlaceName"
import PlaceThumb from "./PlaceThumb"

export interface PlaceRowData { item: MapPlace; distanceM: number }

/** Liste des lieux de la zone (T3) : presentative. Favoris et distance viennent de l'appelant. */
export default function PlaceList({ rows, lang, labels, favs, showDistance, categoryName, onToggleFavorite, onSelect, selectedId }: {
  rows: PlaceRowData[]
  lang: string
  labels: MapLabels
  favs: readonly string[]
  showDistance: boolean
  categoryName: (id: string) => string | undefined
  onToggleFavorite: (id: string) => void
  /** AC-07 : toucher une ligne montre le lieu sur la carte (l'apercu porte le lien vers la fiche) */
  onSelect: (id: string) => void
  selectedId: string | null
}) {
  return (
    <ul className="ag-list" aria-label={labels.list}>
      {rows.map(({ item, distanceM }) => (
        <li key={item.id} className="ag-row" data-selected={selectedId === item.id || undefined}>
          <button type="button" className="ag-row-link" aria-pressed={selectedId === item.id} onClick={() => onSelect(item.id)}>
            <PlaceThumb url={item.photoUrl} label={labels.photoMissing} small />
            <span className="min-w-0 flex-1">
              <span className="ag-row-name"><PlaceName name={item.name} latin={item.nameLatin} latinLang={labels.latinLang} /></span>
              <span className="ag-row-sub"><span className="ag-dot" style={{ background: `var(--cat-${item.category})` }} />{categoryName(item.category)}{showDistance ? <> · <bdi dir="ltr">{formatDistance(distanceM, lang)}</bdi></> : null}</span>
            </span>
          </button>
          <HeartToggle className="ag-row-heart" size={20} on={favs.includes(item.id)} onToggle={() => onToggleFavorite(item.id)} keep={labels.keep} kept={labels.kept} />
        </li>
      ))}
    </ul>
  )
}
