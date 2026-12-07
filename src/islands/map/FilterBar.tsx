import { X } from "lucide-react"
import { CategoryDot } from "../categoryIcons"
import { toggleCategoryFilter, clearFilters } from "../../state/filters"
import { selectForm } from "../../domain/plural"
import { countMatching } from "../../domain/mapView"
import type { MapLabels, MapPlace } from "../../lib/mapContract"
import type { Filters } from "../../domain/types"

/** Pastilles de categories (T0) + actions de filtre (AC-11 : "Voir N lieux" cadre la selection). */
export default function FilterBar({ labels, places, filters, onFit }: {
  labels: MapLabels
  places: MapPlace[]
  filters: Filters
  onFit: () => void
}) {
  return (
    <>
      {filters.categories.length ? (
        <div className="ag-filter-actions">
          <button type="button" className="ag-filter-btn" onClick={onFit}>{selectForm(labels.seeResults.forms, labels.seeResults.locale, countMatching(places, filters)).replaceAll("{n}", String(countMatching(places, filters)))}</button>
          <button type="button" className="ag-filter-btn ag-filter-clear" onClick={clearFilters}>{labels.states.clearFilters}</button>
        </div>
      ) : null}
      <div className="ag-chips">
        {labels.categories.map((c) => (
          <button key={c.id} type="button" className="ag-chip" aria-pressed={filters.categories.includes(c.id)} onClick={() => toggleCategoryFilter(c.id)}>
            <CategoryDot id={c.id} icon={c.icon} size={22} />
            <span>{c.short}</span>
            {filters.categories.includes(c.id) ? <X size={14} aria-hidden="true" /> : null}
          </button>
        ))}
      </div>
    </>
  )
}
