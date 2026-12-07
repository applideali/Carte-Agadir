// Geographie partagee : distance et extraction de coordonnees depuis les liens de cartes.
export function distMeters(a, b) {
  const R = 6371000, rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

// coordonnees visibles dans un lien Bing/Google Maps (google !3d/!4d, @lat,lng, dir// ; bing cp=, pos=)
export function coordsFromLink(u) {
  if (!u) return null
  const s = String(u)
  let m = s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)
  if (m) return { lat: +m[1], lng: +m[2] }
  m = s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)
  if (m) return { lat: +m[1], lng: +m[2] }
  m = s.match(/dir\/\/(-?\d+\.\d+),(-?\d+\.\d+)/)
  if (m) return { lat: +m[1], lng: +m[2] }
  m = s.match(/cp=(-?\d+\.\d+)~(-?\d+\.\d+)/)
  if (m) return { lat: +m[1], lng: +m[2] }
  m = s.match(/pos=(-?\d+\.\d+)_(-?\d+\.\d+)/)
  if (m) return { lat: +m[1], lng: +m[2] }
  return null
}
