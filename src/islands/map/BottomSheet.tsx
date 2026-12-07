import { useRef } from "react"
import { List } from "lucide-react"
import { selectForm } from "../../domain/plural"
import StateNotice from "../StateNotice"
import PlacePreview from "../PlacePreview"
import PlaceList from "../PlaceList"
import { visibleRows, type Bounds } from "../../domain/mapView"
import type { MapLabels, MapPlace } from "../../lib/mapContract"

/** Feuille du bas (T1, T3) : poignee, apercu du lieu choisi, compteur de zone (AC-07), liste. */
export default function BottomSheet({ labels, lang, rows, viewBounds, center, userPos, zoneReady, full, onFull, selected, catName, favs, onToggleFavorite, onSelect, sel, noResult, onClearFilters }: {
  labels: MapLabels
  lang: string
  rows: MapPlace[]
  viewBounds: Bounds | null
  center: { lat: number; lng: number }
  userPos: { lat: number; lng: number } | null
  zoneReady: boolean
  full: boolean
  onFull: (v: boolean) => void
  selected: MapPlace | null
  catName: (id: string) => string | undefined
  favs: string[]
  onToggleFavorite: (id: string) => void
  onSelect: (id: string) => void
  sel: string | null
  noResult: boolean
  onClearFilters: () => void
}) {
  const drag = useRef<{ y: number; moved: boolean } | null>(null)
  const zone = rows.length
  return (
    <section className={`ag-sheet${full ? " is-full" : ""}${selected ? " has-preview" : ""}`} aria-live="polite">
      <div
        className="ag-sheet-head"
        onPointerDown={(e) => { drag.current = { y: e.clientY, moved: false }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }}
        onPointerUp={(e) => {
          const d = drag.current; drag.current = null
          if (!d) return
          const dy = e.clientY - d.y
          if (dy < -30) onFull(true)
          else if (dy > 30) onFull(false)
        }}
      >
        <span className="ag-grip" aria-hidden="true" />
      </div>
      {selected ? <PlacePreview place={selected} categoryName={catName(selected.category)} labels={labels} /> : null}
      <div className="ag-zone">
        <div>
          <p className="ag-zone-title">{zoneReady ? selectForm(labels.zoneCount.forms, labels.zoneCount.locale, zone).replaceAll("{n}", String(zone)) : " "}</p>
          <p className="ag-zone-hint ag-hint-swipe">{labels.listHint}</p>
          <p className="ag-zone-hint ag-hint-sort">{userPos ? labels.sortLine : labels.sortCenter}</p>
        </div>
        <button type="button" className="ag-listbtn" aria-expanded={full} onClick={() => onFull(!full)}>
          <List size={16} aria-hidden="true" />
          {labels.list}
        </button>
      </div>
      {noResult ? (
        <StateNotice className="ag-state-sheet" title={labels.states.noResultTitle} text={labels.states.noResultText} actions={[{ label: labels.states.clearFilters, onClick: onClearFilters, primary: true }]} />
      ) : null}
      <PlaceList rows={visibleRows(rows, viewBounds, userPos ?? center)} lang={lang} labels={labels} favs={favs} showDistance={userPos !== null} categoryName={catName} onToggleFavorite={onToggleFavorite} onSelect={onSelect} selectedId={sel} />
    </section>
  )
}
