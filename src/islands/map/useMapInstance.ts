import { useEffect, useRef } from "react"
import * as maplibregl from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import { layers, namedFlavor } from "@protomaps/basemaps"
import { Protocol } from "pmtiles"
import workerUrl from "../worker"

let registered = false
/** Delai avant de declarer la carte en echec (valeur de travail, non precisee au PRD : a valider). */
const MAP_LOAD_TIMEOUT_MS = 20000

/** Cree et detruit l'instance MapLibre (style, protocole pmtiles, gestion d'erreur). Reessayer = attempt + 1 = nouvelle instance. */
/** Une seule police (Regular) : Medium et Italic ajoutent 2 fichiers de glyphes (154 Ko) au 1er rendu. */
function unifyFonts<L extends { layout?: Record<string, unknown> }>(layer: L): L {
  const f = layer.layout?.["text-font"]
  if (!Array.isArray(f)) return layer
  return { ...layer, layout: { ...layer.layout, "text-font": ["Noto Sans Regular"] } }
}

export function useMapInstance({ el, lang, pmtilesUrl, attempt, onFailed, onBackgroundClick }: {
  el: React.RefObject<HTMLDivElement | null>
  lang: string
  pmtilesUrl: string
  attempt: number
  onFailed: () => void
  onBackgroundClick: () => void
}) {
  const mapRef = useRef<maplibregl.Map | null>(null)
  const failRef = useRef(onFailed)
  failRef.current = onFailed
  const clickRef = useRef(onBackgroundClick)
  clickRef.current = onBackgroundClick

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
      layers: layers("protomaps", flavor, { lang }).map(unifyFonts),
    }
    const map = new maplibregl.Map({ container: el.current, style, center: [-9.6, 30.42], zoom: 11.5, maxZoom: 14, attributionControl: false })
    mapRef.current = map
    // Etat erreur de la carte (page 23) : le fond de carte (source protomaps) ou le style ne charge pas, ou delai depasse. Reste affiche jusqu'a Reessayer.
    let loaded = false
    let alive = true
    const timer = window.setTimeout(() => { if (alive && !loaded) failRef.current() }, MAP_LOAD_TIMEOUT_MS)
    map.on("error", (e) => { const id = (e as { sourceId?: string }).sourceId; if (alive && (!id || id === "protomaps")) failRef.current() })
    map.once("load", () => { loaded = true; window.clearTimeout(timer) })
    // Pont de test e2e uniquement : navigator.webdriver n'est vrai que sous automation (Playwright).
    if (navigator.webdriver) (window as unknown as { __map: maplibregl.Map }).__map = map
    map.touchZoomRotate.disableRotation()
    map.dragRotate.disable()
    let tileMarked = false
    map.on("sourcedata", (e) => { if (!tileMarked && e.sourceId === "protomaps" && (e as { tile?: unknown }).tile) { tileMarked = true; performance.mark("map-tile") } })
    map.on("click", () => clickRef.current())
    return () => { alive = false; window.clearTimeout(timer); map.remove(); mapRef.current = null }
  }, [attempt])
  return mapRef
}
