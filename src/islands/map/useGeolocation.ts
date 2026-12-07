import { useState } from "react"
import type * as maplibregl from "maplibre-gl"

/** Bouton "Me localiser" : position du visiteur + centrage. Refus ou absence = etat dedie (page 23). */
export function useGeolocation(mapRef: React.RefObject<maplibregl.Map | null>) {
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null)
  const [locDenied, setLocDenied] = useState(false)
  const locate = () => {
    setLocDenied(false)
    if (!navigator.geolocation) { setLocDenied(true); return }
    navigator.geolocation.getCurrentPosition((pos) => {
      setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude })
      mapRef.current?.easeTo({ center: [pos.coords.longitude, pos.coords.latitude], zoom: 14 })
    }, () => setLocDenied(true), { enableHighAccuracy: true, timeout: 8000 })
  }
  return { userPos, locDenied, locate }
}
