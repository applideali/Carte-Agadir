import { Search, X, Globe } from "lucide-react"

/** Barre de recherche (AC-06) : saisie, effacement, bouton langue. */
export default function SearchBar({ query, onQuery, labels, langOpen, onToggleLang, onFocus, onBlur }: {
  query: string
  onQuery: (q: string) => void
  labels: { search: string; clearSearch: string; langLabel: string; langCode: string }
  langOpen: boolean
  onToggleLang: () => void
  onFocus?: () => void
  onBlur?: () => void
}) {
  return (
    <div className="ag-search">
      <Search size={20} aria-hidden="true" className="shrink-0 text-(--text-muted)" />
      <span className="ag-search-field">
        <input type="search" className="ag-search-input" value={query} onChange={(e) => onQuery(e.target.value)} onFocus={onFocus} onBlur={onBlur} aria-label={labels.search} autoComplete="off" enterKeyHint="search" />
        {query ? null : <span className="ag-search-hint" aria-hidden="true">{labels.search}</span>}
      </span>
      {query ? <button type="button" className="ag-search-clear" aria-label={labels.clearSearch} onClick={() => onQuery("")}><X size={18} aria-hidden="true" /></button> : null}
      <button type="button" className="ag-lang" aria-haspopup="true" aria-expanded={langOpen} aria-label={labels.langLabel} onClick={onToggleLang}>
        <Globe size={16} aria-hidden="true" />
        <span>{labels.langCode}</span>
      </button>
    </div>
  )
}
