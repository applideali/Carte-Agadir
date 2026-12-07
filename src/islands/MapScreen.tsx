import { Globe, List, LocateFixed, Search, X } from "lucide-react"
import * as maplibregl from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import { layers, namedFlavor } from "@protomaps/basemaps"
import { Protocol } from "pmtiles"
import { useEffect, useMemo, useRef, useState } from "react"
import { selectForm, type PluralText } from "../domain/plural"
import { categoriesFromQuery, distanceM, showNoResult } from "../domain/rules"
import { useStore } from "@nanostores/react"
import type { Category, Lang } from "../domain/types"
import type { LanguageOption } from "../lib/languageOptions"
import { $favorites, hydrateFavorites, toggleFavorite } from "../state/favorites"
import { $filters, clearFilters, toggleCategoryFilter } from "../state/filters"
import LanguageList from "./LanguageList"
import WelcomeNotice from "./WelcomeNotice"
import OfflineBanner from "./OfflineBanner"
import PlaceList from "./PlaceList"
import StateNotice from "./StateNotice"
import PlacePreview from "./PlacePreview"
import { countMatching, focusTarget, visibleRows } from "../usecases/places"
import { searchSuggestions, SEARCH_MIN_CHARS, type Searchable, type Suggestion } from "../domain/search"
import { CategoryDot, iconSvg } from "./categoryIcons"
import workerUrl from "./worker"

export interface MapPlace {
  id: string
  category: Category
  name: string
  /** true : nom latin dans une page arabe (isole en ltr) */
  nameLatin: boolean
  lat: number
  lng: number
  line: string
  href: string
  photoUrl?: string
  /** forme cherchable (AC-06), calculee cote serveur dans la langue de la page */
  search: Searchable
}
export interface MapLabels {
  search: string
  welcome: string
  searchResults: string
  clearSearch: string
  kinds: { place: string; category: string; address: string }
  langCode: string
  langLabel: string
  /** langue du nom latin (config : langue par defaut) */
  latinLang: string
  languages: LanguageOption[]
  offline: string
  kept: string
  locate: string
  zoneCount: PluralText
  placesCount: PluralText
  seeResults: PluralText
  list: string
  listHint: string
  sortLine: string
  sortCenter: string
  keep: string
  seeFiche: string
  photoMissing: string
  attribution: string
  legend: string
  /** textes des etats (S3, pages 23-24) */
  states: { errorTitle: string; errorText: string; retry: string; backToMap: string; locTitle: string; locText: string; noResultTitle: string; noResultText: string; clearFilters: string }
  categories: { id: string; icon: string; short: string; full: string }[]
}
interface Props {
  lang: string
  dir: "ltr" | "rtl"
  places: MapPlace[]
  labels: MapLabels
  pmtilesUrl: string
  /** gabarit "{n}" du compteur de zone */
}

let registered = false
/** Delai avant de declarer la carte en echec (valeur de travail, non precisee au PRD : a valider). */
const MAP_LOAD_TIMEOUT_MS = 20000

export default function MapScreen({ lang, dir, places, labels, pmtilesUrl }: Props) {
  const catById = new Map(labels.categories.map((c) => [c.id, c]))
  const el = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const [sel, setSel] = useState<string | null>(null)
  const [langOpen, setLangOpen] = useState(false)
  const [query, setQuery] = useState("")
  const suggestions = useMemo(
    () => searchSuggestions({ places: places.map((p) => p.search), categories: labels.categories.map((c) => ({ id: c.id, label: c.full, count: places.filter((p) => p.category === c.id).length })), query, lang }),
    [places, labels.categories, query, lang],
  )
  const searching = query.trim().length >= SEARCH_MIN_CHARS
  const filters = useStore($filters)
  const favs = useStore($favorites)
  const shown = useMemo(() => (filters.categories.length ? places.filter((p) => filters.categories.includes(p.category)) : places), [places, filters])
  const shownRef = useRef(shown)
  shownRef.current = shown
  const [rows, setRows] = useState<MapPlace[]>(places)
  const [center, setCenter] = useState<{ lat: number; lng: number }>({ lat: 30.42, lng: -9.6 })
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null)
  const [full, setFull] = useState(false)
  /** vrai quand la carte a donne sa zone : avant, le compteur ne dit rien plutot qu'un nombre faux (AC-07) */
  const [zoneReady, setZoneReady] = useState(false)
  const [mapFailed, setMapFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [locDenied, setLocDenied] = useState(false)
  const drag = useRef<{ y: number; moved: boolean } | null>(null)
  const zone = rows.length
  const selected = shown.find((p) => p.id === sel) ?? null
  const markers = useRef(new Map<string, maplibregl.Marker>())
  const selRef = useRef<string | null>(null)
  selRef.current = sel

  useEffect(() => {
    if (!el.current) return
    if (!registered) { maplibregl.setWorkerUrl(workerUrl); registered = true }
    // Protocole neuf a chaque creation : un echec reseau en cache n'empeche pas Reessayer.
    maplibregl.removeProtocol("pmtiles")
    maplibregl.addProtocol("pmtiles", new Protocol().tile)
    const css = getComputedStyle(document.documentElement)
    const flavor = { ...namedFlavor("light"), water: css.getPropertyValue("--map-sea").trim(), earth: css.getPropertyValue("--map-land").trim() }
    const style: maplibregl.StyleSpecification = {
      version: 8,
      glyphs: location.origin + "/map-assets/fonts/{fontstack}/{range}.pbf",
      sprite: new URL("/map-assets/sprites/v4/light", location.origin).href,
      sources: { protomaps: { type: "vector", url: "pmtiles://" + new URL(pmtilesUrl, location.origin).href } },
      layers: layers("protomaps", flavor, { lang }),
    }
    const map = new maplibregl.Map({ container: el.current, style, center: [-9.6, 30.42], zoom: 11.5, maxZoom: 14, attributionControl: false })
    mapRef.current = map
    // Etat erreur de la carte (page 23) : le fond de carte (source protomaps) ou le style ne charge pas, ou delai depasse. Reste affiche jusqu'a Reessayer.
    setMapFailed(false)
    let loaded = false
    let alive = true
    const timer = window.setTimeout(() => { if (alive && !loaded) setMapFailed(true) }, MAP_LOAD_TIMEOUT_MS)
    map.on("error", (e) => { const id = (e as { sourceId?: string }).sourceId; if (alive && (!id || id === "protomaps")) setMapFailed(true) })
    map.once("load", () => { loaded = true; window.clearTimeout(timer) })
    ;(window as unknown as { __map: maplibregl.Map }).__map = map
    map.touchZoomRotate.disableRotation()
    map.dragRotate.disable()

    const byId = new Map(places.map((p) => [p.id, p]))
    const updateZone = () => {
      const b = map.getBounds()
      const c = map.getCenter()
      setCenter({ lat: c.lat, lng: c.lng })
      setZoneReady(true)
      setRows(shownRef.current.filter((p) => b.contains([p.lng, p.lat])))
    }
    const render = () => {
      if (!map.getSource("places") || !map.isSourceLoaded("places")) return
      const feats = map.querySourceFeatures("places")
      const seen = new Set<string>()
      for (const f of feats) {
        const props = f.properties as Record<string, unknown>
        const isCluster = !!props.cluster
        const key = isCluster ? `c${props.cluster_id}` : String(props.id)
        if (seen.has(key)) continue
        seen.add(key)
        if (markers.current.has(key)) continue
        const coords = (f.geometry as { coordinates: unknown }).coordinates as [number, number]
        const node = document.createElement("button")
        node.type = "button"
        if (isCluster) {
          node.className = "ag-cluster"
          node.textContent = String(props.point_count)
          node.setAttribute("aria-label", `${props.point_count}`)
          node.onclick = async (ev) => {
            ev.stopPropagation()
            const z = await (map.getSource("places") as maplibregl.GeoJSONSource).getClusterExpansionZoom(props.cluster_id as number)
            map.easeTo({ center: coords, zoom: z + 0.5 })
          }
        } else {
          const p = byId.get(String(props.id))!
          node.className = "ag-marker"
          node.dataset.id = p.id
          node.style.background = `var(--cat-${p.category})`
          node.innerHTML = iconSvg(catById.get(p.category)?.icon ?? "", 16)
          node.setAttribute("aria-label", p.name)
          node.onclick = (ev) => {
            ev.stopPropagation()
            performance.mark("tap")
            setSel(p.id)
            map.easeTo({ center: coords, offset: [0, -80], duration: 250 })
          }
        }
        markers.current.set(key, new maplibregl.Marker({ element: node }).setLngLat(coords).addTo(map))
      }
      for (const [k, m] of markers.current) if (!seen.has(k)) { m.remove(); markers.current.delete(k) }
    }
    map.on("load", () => {
      map.addSource("places", {
        type: "geojson",
        cluster: true,
        clusterRadius: 44,
        clusterMaxZoom: 14,
        data: { type: "FeatureCollection", features: shownRef.current.map((p) => ({ type: "Feature", properties: { id: p.id, cat: p.category }, geometry: { type: "Point", coordinates: [p.lng, p.lat] } })) },
      })
      // une source sans couche ne charge pas ses tuiles : couche invisible, les marqueurs sont des elements HTML
      map.addLayer({ id: "places-keepalive", type: "circle", source: "places", paint: { "circle-radius": 1, "circle-opacity": 0 } })
      map.on("sourcedata", (e) => { if (e.sourceId === "places") render() })
      map.on("move", render)
      map.on("moveend", () => { render(); updateZone() })
      map.once("idle", () => { render(); updateZone(); performance.mark("marker-tappable") })
    })
    let tileMarked = false
    map.on("sourcedata", (e) => { if (!tileMarked && e.sourceId === "protomaps" && (e as { tile?: unknown }).tile) { tileMarked = true; performance.mark("map-tile") } })
    map.on("click", () => setSel(null))
    return () => { alive = false; window.clearTimeout(timer); markers.current.clear(); map.remove() }
  }, [attempt])

  useEffect(() => hydrateFavorites(), [])

  /** T0 : un lien ?cat=id ouvre la carte deja filtree (lu apres le montage, memes regles que les pastilles). */
  useEffect(() => {
    const ids = categoriesFromQuery(location.search, labels.categories.map((c) => c.id))
    for (const id of ids) if (!$filters.get().categories.includes(id)) toggleCategoryFilter(id)
  }, [])

  /** Un filtre change : la source et les marqueurs suivent. */
  useEffect(() => {
    const map = mapRef.current
    const src = map?.getSource("places") as maplibregl.GeoJSONSource | undefined
    if (!map || !src) return
    src.setData({ type: "FeatureCollection", features: shown.map((p) => ({ type: "Feature", properties: { id: p.id, cat: p.category }, geometry: { type: "Point", coordinates: [p.lng, p.lat] } })) })
    for (const m of markers.current.values()) m.remove()
    markers.current.clear()
    const b = map.getBounds()
    setRows(shown.filter((p) => b.contains([p.lng, p.lat])))
    setSel((cur) => (cur && shown.some((p) => p.id === cur) ? cur : null))
  }, [shown])

  useEffect(() => {
    document.querySelectorAll<HTMLElement>(".ag-marker").forEach((n) => n.classList.toggle("is-selected", n.dataset.id === sel))
    if (sel) requestAnimationFrame(() => performance.mark("sheet-open"))
  }, [sel, rows])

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
  const pickCategory = (id: string) => { if (!filters.categories.includes(id)) toggleCategoryFilter(id); setQuery("") }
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

  const locate = () => {
    setLocDenied(false)
    if (!navigator.geolocation) { setLocDenied(true); return }
    navigator.geolocation.getCurrentPosition((pos) => {
      setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude })
      mapRef.current?.easeTo({ center: [pos.coords.longitude, pos.coords.latitude], zoom: 14 })
    }, () => setLocDenied(true), { enableHighAccuracy: true, timeout: 8000 })
  }

  return (
    <div className="ag-app" dir={dir} lang={lang}>
      <OfflineBanner text={labels.offline} />
      {mapFailed ? (
        <StateNotice className="ag-state-over" role="alert" icon="alert" title={labels.states.errorTitle} text={labels.states.errorText}
          actions={[{ label: labels.states.retry, onClick: () => setAttempt((n) => n + 1), primary: true }, { label: labels.states.backToMap, href: `/${lang}/` }]} />
      ) : null}
      {locDenied ? (
        <StateNotice className="ag-state-top" icon="alert" title={labels.states.locTitle} text={labels.states.locText}
          actions={[{ label: labels.states.retry, onClick: locate, primary: true }]} />
      ) : null}
      <div className="ag-top">
        <div className="ag-search">
          <Search size={20} aria-hidden="true" className="shrink-0 text-(--text-muted)" />
          <span className="ag-search-field">
            <input type="search" className="ag-search-input" value={query} onChange={(e) => setQuery(e.target.value)} aria-label={labels.search} autoComplete="off" enterKeyHint="search" />
            {query ? null : <span className="ag-search-hint" aria-hidden="true">{labels.search}</span>}
          </span>
          {query ? <button type="button" className="ag-search-clear" aria-label={labels.clearSearch} onClick={() => setQuery("")}><X size={18} aria-hidden="true" /></button> : null}
          <button type="button" className="ag-lang" aria-haspopup="true" aria-expanded={langOpen} aria-label={labels.langLabel} onClick={() => setLangOpen((v) => !v)}>
            <Globe size={16} aria-hidden="true" />
            <span>{labels.langCode}</span>
          </button>
        </div>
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
                      <a className="ag-suggest-item" href={places.find((p) => p.id === s.id)?.href}>
                        <span className="ag-suggest-label">{s.label}</span><span className="ag-suggest-sub">{suggestLabel(s)}</span>
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
        <WelcomeNotice text={labels.welcome} lang={lang} />
        {langOpen ? <div className="ag-langpop"><LanguageList options={labels.languages} label={labels.langLabel} /></div> : null}
        {filters.categories.length ? (
          <div className="ag-filter-actions">
            <button type="button" className="ag-filter-btn" onClick={fitSelection}>{selectForm(labels.seeResults.forms, labels.seeResults.locale, countMatching(places, filters)).replaceAll("{n}", String(countMatching(places, filters)))}</button>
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
      <section className={`ag-sheet${full ? " is-full" : ""}${selected ? " has-preview" : ""}`} aria-live="polite">
        <div
          className="ag-sheet-head"
          onPointerDown={(e) => { drag.current = { y: e.clientY, moved: false }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }}
          onPointerUp={(e) => {
            const d = drag.current; drag.current = null
            if (!d) return
            const dy = e.clientY - d.y
            if (dy < -30) setFull(true)
            else if (dy > 30) setFull(false)
          }}
        >
          <span className="ag-grip" aria-hidden="true" />
        </div>
        {selected ? <PlacePreview place={selected} categoryName={catById.get(selected.category)?.full} labels={labels} /> : null}
        <div className="ag-zone">
          <div>
            <p className="ag-zone-title">{zoneReady ? selectForm(labels.zoneCount.forms, labels.zoneCount.locale, zone).replaceAll("{n}", String(zone)) : "\u00a0"}</p>
            <p className="ag-zone-hint ag-hint-swipe">{labels.listHint}</p>
            <p className="ag-zone-hint ag-hint-sort">{userPos ? labels.sortLine : labels.sortCenter}</p>
          </div>
          <button type="button" className="ag-listbtn" aria-expanded={full} onClick={() => setFull((v) => !v)}>
            <List size={16} aria-hidden="true" />
            {labels.list}
          </button>
        </div>
        {showNoResult(filters, shown.length) && !mapFailed ? (
          <StateNotice className="ag-state-sheet" title={labels.states.noResultTitle} text={labels.states.noResultText} actions={[{ label: labels.states.clearFilters, onClick: clearFilters, primary: true }]} />
        ) : null}
        <PlaceList rows={visibleRows(rows, bounds(rows, center), userPos ?? center)} lang={lang} labels={labels} favs={favs} showDistance={userPos !== null} categoryName={(id) => catById.get(id)?.full} onToggleFavorite={toggleFavorite} onSelect={focusPlace} selectedId={sel} />
      </section>
      {/* Place de la carte dans l'ordre de tabulation : apres la recherche, les pastilles et la liste (z-index la garde sous eux) */}
      <div ref={el} className="ag-map" role="application" aria-label="Carte" />
    </div>
  )
}

/** La liste porte deja la zone visible (rows) : bornes larges, le filtre de zone est fait en amont. */
function bounds(_rows: MapPlace[], _c: { lat: number; lng: number }) {
  return { west: -180, south: -90, east: 180, north: 90 }
}
