// Geocodage unique des lignes de l'Excel (Hotels Agadir + Restaurants), conforme a la politique Nominatim :
// 1 req/s max, un seul fil, User-Agent identifiant, resultats caches (reprend ou il s'est arrete).
// Liens avec coordonnees visibles = source "lien" ; reponses Nominatim = source "adresse".
import { readFileSync, writeFileSync, existsSync } from "node:fs"

const XLSX = "/downloads/Carte Agadir - Localités (source Excel Ali).xlsx"
const CACHE = "/tmp/geocode-cache.json"
const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, "utf8")) : {}
const save = () => writeFileSync(CACHE, JSON.stringify(cache))

// extraction de coordonnees depuis un lien Bing/Google Maps
function coordsFromLink(u) {
  if (!u) return null
  const s = String(u)
  let m = s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) // google !3d lat !4d lng
  if (m) return { lat: +m[1], lng: +m[2] }
  m = s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) // google @lat,lng
  if (m) return { lat: +m[1], lng: +m[2] }
  m = s.match(/dir\/\/(-?\d+\.\d+),(-?\d+\.\d+)/) // google dir//lat,lng
  if (m) return { lat: +m[1], lng: +m[2] }
  m = s.match(/cp=(-?\d+\.\d+)~(-?\d+\.\d+)/) // bing cp=lat~lng
  if (m) return { lat: +m[1], lng: +m[2] }
  m = s.match(/pos=(-?\d+\.\d+)_(-?\d+\.\d+)/) // bing pos=lat_lng
  if (m) return { lat: +m[1], lng: +m[2] }
  return null
}

// lecture de l'Excel sans dependance lourde : on reutilise openpyxl cote python ? non, xlsx npm absent.
// On lit le JSON prepare par le script python d'extraction.
const rows = JSON.parse(readFileSync("/tmp/excel-rows.json", "utf8"))

const UA = "carte-agadir-seed/0.1 (projet Carte Agadir, Ali Hassan Eddehbi; contact alihassaneddehbi@gmail.com)"
let done = 0, pending = 0
for (const r of rows) {
  if (cache[r.key] && (cache[r.key].lat != null || (cache[r.key].tries ?? 1) >= 3)) { done++; continue }
  const viaLink = coordsFromLink(r.adresse)
  if (viaLink) { cache[r.key] = { ...viaLink, locationSource: "lien", display: null }; done++; continue }
  const city = r.ville ?? (r.sheet === "Hotels Souss Massa" ? "Souss-Massa" : "Agadir")
  const isLink = /^https?:/i.test(r.adresse)
  const tries = cache[r.key]?.tries ?? 0
  const qs = [`${r.nom}, ${city}, Maroc`, !isLink && r.adresse ? `${r.adresse}, ${city}, Maroc` : null, `${r.nom}, Maroc`].filter(Boolean)
  const q = qs[Math.min(tries, qs.length - 1)].replace(/  +/g, " ")
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=ma&q=${encodeURIComponent(q)}`
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "fr" } })
    const js = await res.json()
    if (Array.isArray(js) && js[0]) cache[r.key] = { lat: +js[0].lat, lng: +js[0].lon, locationSource: "adresse", display: js[0].display_name, tries: tries + 1 }
    else cache[r.key] = { lat: null, lng: null, locationSource: "adresse", display: null, tries: tries + 1 }
  } catch (e) {
    console.error("erreur reseau, arret pour reprise:", e.message); save(); process.exit(2)
  }
  save()
  process.stdout.write(`\rgeocode: ${Object.keys(cache).length}/${rows.length}`)
  await new Promise((r2) => setTimeout(r2, 1100))
}
save()
const missing = rows.filter((r) => !cache[r.key] || cache[r.key].lat == null).length
console.log(`\ntermine: ${Object.keys(cache).length} lignes traitees, ${missing} sans position`)
