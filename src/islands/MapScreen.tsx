import { LocateFixed } from "lucide-react"
import * as maplibregl from "maplibre-gl"
import { useEffect, useMemo, useRef, useState } from "react"
import { selectForm } from "../domain/plural"
import { categoriesFromQuery, showNoResult } from "../domain/filters"
import type { Lang } from "../domain/types"
import type { LanguageDef } from "../domain/languages"
import { useStore } from "@nanostores/react"
import { $favorites, hydrateFavorites, toggleFavorite } from "../state/favorites"
import { $filters, clearFilters, toggleCategoryFilter } from "../state/filters"
import WelcomeNotice from "./WelcomeNotice"
import OfflineBanner from "./OfflineBanner"
import StateNotice from "./StateNotice"
import { focusTarget, type Bounds } from "../domain/mapView"
import { searchSuggestions, SEARCH_MIN_CHARS, type Suggestion } from "../domain/search"
import { addRecent, readRecents, type Recent } from "../lib/recentSearches"
import { CategoryDot } from "./categoryIcons"
import type { MapLabels, MapPlace } from "../lib/mapContract"
import { useMapInstance } from "./map/useMapInstance"
import { useMapMarkers } from "./map/useMapMarkers"
import { useGeolocation } from "./map/useGeolocation"
import SearchBar from "./map/SearchBar"
import FilterBar from "./map/FilterBar"
import BottomSheet from "./map/BottomSheet"
import LanguagePopover from "./map/LanguagePopover"

interface Props {
  lang: string
  dir: "ltr" | "rtl"
  places: MapPlace[]
  labels: MapLabels
  pmtilesUrl: string
  langDefs: LanguageDef[]
}

/** Ecran carte (T1) : composition des hooks et composants de map/. */
export default function MapScreen({ lang, dir, places, labels, pmtilesUrl, langDefs }: Props) {
  const catById = new Map(labels.categories.map((c) => [c.id, c]))
  const el = useRef<HTMLDivElement>(null)
  const [sel, setSel] = useState<string | null>(null)
  const [langOpen, setLangOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [searchFocus, setSearchFocus] = useState(false)
  const [recents, setRecents] = useState<Recent[]>([])
  const suggestions = useMemo(
    () => searchSuggestions({ places: places.map((p) => p.search), categories: labels.categories.map((c) => ({ id: c.id, label: c.full, count: places.filter((p) => p.category === c.id).length })), query, lang }),
    [places, labels.categories, query, lang],
  )
  const searching = query.trim().length >= SEARCH_MIN_CHARS
  const filters = useStore($filters)
  const favs = useStore($favorites)
  const shown = useMemo(() => (filters.categories.length ? places.filter((p) => filters.categories.includes(p.category)) : places), [places, filters])
  const [rows, setRows] = useState<MapPlace[]>(places)
  const [center, setCenter] = useState<{ lat: number; lng: number }>({ lat: 30.42, lng: -9.6 })
  const [viewBounds, setViewBounds] = useState<Bounds | null>(null)
  const [full, setFull] = useState(false)
  /** vrai quand la carte a donne sa zone : avant, le compteur ne dit rien plutot qu'un nombre faux (AC-07) */
  const [zoneReady, setZoneReady] = useState(false)
  const [mapFailed, setMapFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  const mapRef = useMapInstance({ el, lang, pmtilesUrl, attempt, onFailed: () => setMapFailed(true), onBackgroundClick: () => setSel(null) })
  const onZone = (r: MapPlace[], c: { lat: number; lng: number }) => {
    setRows(r)
    setCenter(c)
    setZoneReady(true)
    const b = mapRef.current?.getBounds()
    if (b) setViewBounds({ west: b.getWest(), south: b.getSouth(), east: b.getEast(), north: b.getNorth() })
  }
  useMapMarkers({ mapRef, attempt, places, shown, zoneRows: rows, catById, sel, onSelect: setSel, onZone })
  const { userPos, locDenied, locate } = useGeolocation(mapRef)
  const selected = shown.find((p) => p.id === sel) ?? null

  /** Une selection qui sort du filtre ne reste pas selectionnee. */
  useEffect(() => setRecents(readRecents()), [])
  useEffect(() => {
    setSel((cur) => (cur && shown.some((p) => p.id === cur) ? cur : null))
  }, [shown])

  useEffect(() => hydrateFavorites(), [])

  /** T0 : un lien ?cat=id ouvre la carte deja filtree (lu apres le montage, memes regles que les pastilles). */
  useEffect(() => {
    const ids = categoriesFromQuery(location.search, labels.categories.map((c) => c.id))
    for (const id of ids) if (!$filters.get().categories.includes(id)) toggleCategoryFilter(id)
  }, [])

  useEffect(() => {
    const sheet = document.querySelector<HTMLElement>(".ag-sheet")
    if (!sheet) return
    const mro = new ResizeObserver(() => mapRef.current?.resize())
    if (el.current) mro.observe(el.current)
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty("--sheet-h", `${sheet.offsetHeight}px`))
    ro.observe(sheet)
    return () => { ro.disconnect(); mro.disconnect() }
  }, [])

  /** AC-07 : toucher un lieu dans la liste le montre sur la carte (apercu + centrage), sans quitter l'ecran. */
  const focusPlace = (id: string) => {
    const p = places.find((x) => x.id === id)
    const map = mapRef.current
    if (!p) return
    setSel(id)
    setFull(false)
    if (map) { const t = focusTarget(p, map.getZoom()); map.easeTo({ center: t.center, zoom: t.zoom, offset: [0, -80], duration: 250 }) }
  }
  const pickCategory = (id: string) => {
    if (!filters.categories.includes(id)) toggleCategoryFilter(id)
    setRecents(addRecent({ kind: "category", id, label: catById.get(id)?.full ?? id }))
    setQuery("")
  }
  const rememberPlace = (id: string, label: string) => setRecents(addRecent({ kind: "place", id, label }))
  /** AC-11 : "Voir N lieux" cadre la carte sur toute la selection. */
  const fitSelection = () => {
    const map = mapRef.current
    if (!map || !shown.length) return
    const b = new maplibregl.LngLatBounds()
    for (const p of shown) b.extend([p.lng, p.lat])
    map.fitBounds(b, { padding: { top: 140, bottom: 260, left: 40, right: 40 }, maxZoom: 14, duration: 300 })
  }
  const clearAll = () => { setQuery(""); clearFilters() }
  const suggestLabel = (s: Suggestion) => (s.kind === "category" ? `${labels.kinds.category} · ${selectForm(labels.placesCount.forms, labels.placesCount.locale, s.count).replaceAll("{n}", String(s.count))}` : s.kind === "address" ? `${labels.kinds.address} · ${s.placeLabel}` : `${labels.kinds.place} · ${catById.get(s.categoryId)?.full ?? ""}`)

  return (
    <div className="ag-app" dir={dir} lang={lang}>
      <OfflineBanner text={labels.offline} />
      {mapFailed ? (
        <StateNotice className="ag-state-over" role="alert" icon="alert" title={labels.states.errorTitle} text={labels.states.errorText}
          actions={[{ label: labels.states.retry, onClick: () => { setMapFailed(false); setAttempt((n) => n + 1) }, primary: true }, { label: labels.states.backToMap, href: `/${lang}/` }]} />
      ) : null}
      {locDenied ? (
        <StateNotice className="ag-state-top" icon="alert" title={labels.states.locTitle} text={labels.states.locText}
          actions={[{ label: labels.states.retry, onClick: locate, primary: true }]} />
      ) : null}
      <div className="ag-top">
        <SearchBar query={query} onQuery={setQuery} labels={labels} langOpen={langOpen} onToggleLang={() => setLangOpen((v) => !v)} onFocus={() => setSearchFocus(true)} onBlur={() => window.setTimeout(() => setSearchFocus(false), 200)} />
        {searching ? (
          <div className="ag-suggest" role="region" aria-label={labels.searchResults}>
            {suggestions.length === 0 ? (
              <StateNotice title={labels.states.noResultTitle} text={labels.states.noResultText} actions={[{ label: labels.states.clearFilters, onClick: clearAll, primary: true }]} />
            ) : (
              <ul>
                {suggestions.map((s) => (
                  <li key={`${s.kind}-${s.id}`}>
                    {s.kind === "category" ? (
                      <button type="button" className="ag-suggest-item" onClick={() => pickCategory(s.id)}>
                        <span className="ag-suggest-label">{s.label}</span><span className="ag-suggest-sub">{suggestLabel(s)}</span>
                      </button>
                    ) : (
                      <a className="ag-suggest-item" href={places.find((p) => p.id === s.id)?.href} onClick={() => rememberPlace(s.id, s.label)}>
                        <span className="ag-suggest-label">{s.label}</span><span className="ag-suggest-sub">{suggestLabel(s)}</span>
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : searchFocus && recents.length > 0 ? (
          <div className="ag-suggest" role="region" aria-label={labels.recentSearches}>
            <p className="ag-suggest-h2">{labels.recentSearches}</p>
            <ul>
              {recents.map((r) => (
                <li key={`${r.kind}-${r.id}`}>
                  {r.kind === "category" ? (
                    <button type="button" className="ag-suggest-item" onClick={() => pickCategory(r.id)}>
                      <span className="ag-suggest-label">{r.label}</span><span className="ag-suggest-sub">{labels.kinds.category}</span>
                    </button>
                  ) : (
                    <a className="ag-suggest-item" href={places.find((p) => p.id === r.id)?.href} onClick={() => rememberPlace(r.id, r.label)}>
                      <span className="ag-suggest-label">{r.label}</span><span className="ag-suggest-sub">{labels.kinds.place}</span>
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <WelcomeNotice text={labels.welcome} lang={lang} langDefs={langDefs} />
        {langOpen ? <LanguagePopover options={labels.languages} label={labels.langLabel} /> : null}
        <FilterBar labels={labels} places={places} filters={filters} onFit={fitSelection} />
      </div>
      <button type="button" className="ag-locate" onClick={locate} aria-label={labels.locate}>
        <LocateFixed size={22} aria-hidden="true" />
      </button>
      <p className="ag-attrib"><bdi dir="ltr" lang="en">© OpenStreetMap contributors | Protomaps</bdi></p>
      <details className="ag-legend">
        <summary>{labels.legend}</summary>
        <ul>
          {labels.categories.map((c) => (
            <li key={c.id}><CategoryDot id={c.id} icon={c.icon} size={18} />{c.short}</li>
          ))}
        </ul>
      </details>
      <BottomSheet
        labels={labels} lang={lang} rows={rows} viewBounds={viewBounds} center={center} userPos={userPos} zoneReady={zoneReady}
        full={full} onFull={setFull} selected={selected} catName={(id) => catById.get(id)?.full} favs={favs}
        onToggleFavorite={toggleFavorite} onSelect={focusPlace} sel={sel}
        noResult={showNoResult(filters, shown.length) && !mapFailed} onClearFilters={clearFilters}
      />
      {/* Place de la carte dans l'ordre de tabulation : apres la recherche, les pastilles et la liste (z-index la garde sous eux) */}
      <div ref={el} className="ag-map" role="application" aria-label={labels.map} />
    </div>
  )
}
