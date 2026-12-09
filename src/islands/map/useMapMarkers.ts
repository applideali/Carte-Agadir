import { useEffect, useRef } from "react"
import * as maplibregl from "maplibre-gl"
import type { MapPlace } from "../../lib/mapContract"
import { iconSvg } from "../categoryIcons"
import { clusterSize } from "./clusterSize"

/** Source geojson + marqueurs HTML + suivi de la zone visible. Les marqueurs sont des elements HTML :
    une source sans couche ne charge pas ses tuiles, d'ou la couche invisible places-keepalive. */
export function useMapMarkers({ mapRef, attempt, places, shown, zoneRows, catById, sel, onSelect, onZone }: {
  mapRef: React.RefObject<maplibregl.Map | null>
  attempt: number
  places: MapPlace[]
  shown: MapPlace[]
  /** lignes de la zone visible : seulement pour reappliquer la pastille selectionnee apres un deplacement */
  zoneRows: MapPlace[]
  catById: Map<string, { id: string; icon: string; short: string; full: string }>
  sel: string | null
  onSelect: (id: string) => void
  onZone: (rows: MapPlace[], center: { lat: number; lng: number }) => void
}) {
  const markers = useRef(new Map<string, maplibregl.Marker>())
  const shownRef = useRef(shown)
  shownRef.current = shown
  const byIdRef = useRef(new Map(places.map((p) => [p.id, p])))
  byIdRef.current = new Map(places.map((p) => [p.id, p]))
  const catRef = useRef(catById)
  catRef.current = catById
  const selRef = useRef(onSelect)
  selRef.current = onSelect
  const zoneRef = useRef(onZone)
  zoneRef.current = onZone

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const updateZone = () => {
      const b = map.getBounds()
      const c = map.getCenter()
      zoneRef.current(shownRef.current.filter((p) => b.contains([p.lng, p.lat])), { lat: c.lat, lng: c.lng })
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
          { const d = clusterSize(Number(props.point_count)); node.style.width = `${d}px`; node.style.height = `${d}px` }
          node.setAttribute("aria-label", `${props.point_count}`)
          node.onclick = async (ev) => {
            ev.stopPropagation()
            const z = await (map.getSource("places") as maplibregl.GeoJSONSource).getClusterExpansionZoom(props.cluster_id as number)
            map.easeTo({ center: coords, zoom: z + 0.5 })
          }
        } else {
          const p = byIdRef.current.get(String(props.id))!
          node.className = "ag-marker"
          node.dataset.id = p.id
          node.style.background = `var(--cat-${p.category})`
          node.innerHTML = iconSvg(catRef.current.get(p.category)?.icon ?? "", 16, 2, `var(--cat-${p.category}-on, var(--on-color))`)
          node.setAttribute("aria-label", p.name)
          node.onclick = (ev) => {
            ev.stopPropagation()
            performance.mark("tap")
            selRef.current(p.id)
            map.easeTo({ center: coords, offset: [0, -80], duration: 250 })
          }
        }
        markers.current.set(key, new maplibregl.Marker({ element: node }).setLngLat(coords).addTo(map))
      }
      for (const [k, m] of markers.current) if (!seen.has(k)) { m.remove(); markers.current.delete(k) }
    }
    const onLoad = () => {
      map.addSource("places", {
        type: "geojson",
        cluster: true,
        clusterRadius: 44,
        clusterMaxZoom: 14,
        data: { type: "FeatureCollection", features: shownRef.current.map((p) => ({ type: "Feature", properties: { id: p.id, cat: p.category }, geometry: { type: "Point", coordinates: [p.lng, p.lat] } })) },
      })
      map.addLayer({ id: "places-keepalive", type: "circle", source: "places", paint: { "circle-radius": 1, "circle-opacity": 0 } })
      map.on("sourcedata", onSourceData)
      map.on("move", render)
      map.on("moveend", onMoveEnd)
      map.once("idle", () => { render(); updateZone(); performance.mark("marker-tappable") })
    }
    const onSourceData = (e: maplibregl.MapSourceDataEvent) => { if (e.sourceId === "places") render() }
    const onMoveEnd = () => { render(); updateZone() }
    if (map.loaded()) onLoad()
    else map.on("load", onLoad)
    return () => {
      map.off("load", onLoad)
      map.off("sourcedata", onSourceData)
      map.off("move", render)
      map.off("moveend", onMoveEnd)
      for (const m of markers.current.values()) m.remove()
      markers.current.clear()
    }
  }, [attempt])

  /** Un filtre change : la source et les marqueurs suivent. */
  useEffect(() => {
    const map = mapRef.current
    const src = map?.getSource("places") as maplibregl.GeoJSONSource | undefined
    if (!map || !src) return
    src.setData({ type: "FeatureCollection", features: shown.map((p) => ({ type: "Feature", properties: { id: p.id, cat: p.category }, geometry: { type: "Point", coordinates: [p.lng, p.lat] } })) })
    for (const m of markers.current.values()) m.remove()
    markers.current.clear()
    const b = map.getBounds()
    zoneRef.current(shown.filter((p) => b.contains([p.lng, p.lat])), { lat: map.getCenter().lat, lng: map.getCenter().lng })
  }, [shown])

  /** Pastille selectionnee : classe visuelle + marque de perf a l'ouverture de l'apercu. */
  useEffect(() => {
    document.querySelectorAll<HTMLElement>(".ag-marker").forEach((n) => n.classList.toggle("is-selected", n.dataset.id === sel))
    if (sel) requestAnimationFrame(() => performance.mark("sheet-open"))
  }, [sel, zoneRows])
}
