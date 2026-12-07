// Geocodage unique des lignes de l'Excel (Hotels Agadir + Restaurants), conforme a la politique Nominatim :
// 1 req/s max, un seul fil, User-Agent identifiant, resultats caches (reprend ou il s'est arrete).
// Liens avec coordonnees visibles = source "lien" ; reponses Nominatim = source "adresse".
import { readFileSync, writeFileSync, existsSync } from "node:fs"
import { PATHS } from "./lib/config.mjs"
import { coordsFromLink } from "./lib/geo.mjs"

const CACHE = PATHS.geocodeCache
const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, "utf8")) : {}
const save = () => writeFileSync(CACHE, JSON.stringify(cache))


// lecture de l'Excel sans dependance lourde : on reutilise openpyxl cote python ? non, xlsx npm absent.
// On lit le JSON prepare par le script python d'extraction.
const rows = JSON.parse(readFileSync(PATHS.excelRows, "utf8"))

// User-Agent identifiant, exige par la politique Nominatim ; pas d'email personnel en dur (verdict Hicham) : le depot sert de contact
const UA = "carte-agadir-seed/0.1 (+https://github.com/applideali/Carte-Agadir)"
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
