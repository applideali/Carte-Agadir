import type { LatLng } from "../domain/mapView"

/** Mode de deplacement des liens "Y aller". Vide par defaut (arbitrage Hicham : mode par defaut de chaque application). Une seule constante pour les 3 liens. */
export const DIRECTIONS_MODE: "" | "walking" = ""

/** AC-12 : "Y aller" ouvre le choix d'application. Liens : cartes du systeme, Google Maps, Waze. Coordonnees avec point decimal (String(), independant de la langue). */
export function directionsLinks(p: LatLng, mode: "" | "walking" = DIRECTIONS_MODE): { id: "geo" | "google" | "waze"; url: string }[] {
  const c = `${p.lat},${p.lng}`
  // Plans : parametre "mode" du format unifie (iOS 18.4+). Google Maps : "travelmode". Waze : aucun parametre de mode documente.
  return [
    { id: "geo", url: `https://maps.apple.com/directions?destination=${c}${mode ? `&mode=${mode}` : ""}` },
    { id: "google", url: `https://www.google.com/maps/dir/?api=1&destination=${c}${mode ? `&travelmode=${mode}` : ""}` },
    { id: "waze", url: `https://waze.com/ul?ll=${c}&navigate=yes` },
  ]
}
