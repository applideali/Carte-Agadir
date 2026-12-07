/** Distance en metres (haversine). */
export function distanceM(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371000
  const rad = (x: number) => (x * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

/** Marche : 80 m par minute (hypothese de calcul, pas une valeur du PRD). */
export const WALK_M_PER_MIN = 80
export function walkMinutes(m: number): number {
  return Math.max(1, Math.round(m / WALK_M_PER_MIN))
}
