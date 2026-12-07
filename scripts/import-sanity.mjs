// Import du jeu de depart (20 lieux OSM, marques exemple=true, decision d'Ali du 7 dec) vers le projet Sanity "Carte Agadir".
// Usage : SANITY_TOKEN_FILE=/chemin/du/jeton node scripts/import-sanity.mjs
// Le jeton (ecriture, usage unique) ne vit que dans le fichier pointe, jamais dans le depot.
// Meme correspondance ligne -> document que rowsToDocs (src/adapters/sanityPlaces.ts), prouvee par le test de contrat.
import { readFileSync, writeFileSync } from "node:fs"

const cfg = { projectId: "t8syjk0l", dataset: "production", apiVersion: "v2025-02-19" }
const rows = JSON.parse(readFileSync(new URL("../data/lieux_agadir.json", import.meta.url), "utf8")).rows
const cats = JSON.parse(readFileSync(new URL("../config/categories.json", import.meta.url), "utf8")).categories
const resolve = (label) => cats.find((c) => c.id === label || (c.sourceLabels ?? []).includes(label))?.id ?? null

const docs = rows.map((r, i) => {
  const category = resolve(r.categorie?.trim())
  if (!r.id || !r.nom?.trim() || !category) throw new Error(`ligne invalide a l'index ${i}`)
  const lat = Number(r.lat); const lng = Number(r.lon)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) throw new Error(`lat/lng invalides a l'index ${i}`)
  const name = [{ _key: "latin", value: r.nom.trim() }]
  if (r.nom_ar?.trim()) name.push({ _key: "ar", value: r.nom_ar.trim() })
  return {
    _type: "place", _id: `place-osm-${r.id}`, id: `osm-${r.id}`, category, zone: "agadir", name,
    location: { _type: "geopoint", lat, lng }, example: true,
    ...(r.photo_url?.trim() ? { photos: [{ _key: "photo-0", url: r.photo_url.trim(), credit: r.photo_credit?.trim() || null }] } : {}),
    ...(r.modele_3d_url?.trim() ? { model3d: { url: r.modele_3d_url.trim() } } : {}),
    ...(r.source?.trim() ? { source: r.source.trim() } : {}),
    ...(r.url?.trim() ? { sourceUrl: r.url.trim() } : {}),
    ...(r.licence?.trim() ? { licence: r.licence.trim() } : {}),
    ...(r.date_extraction?.trim() ? { extractionDate: r.date_extraction.trim() } : {}),
  }
})

writeFileSync("/tmp/sanity-docs.json", JSON.stringify(docs, null, 1))
writeFileSync("/tmp/import-osm.ndjson", docs.map((d) => JSON.stringify(d)).join("\n") + "\n")

// Verdict Hicham : jamais createOrReplace en rejeu. Document absent = createIfNotExists ;
// document existant = patch limite aux champs importes + retrait des anciens champs lat/lng de mon import precedent.
const q = encodeURIComponent('*[_type == "place"]{_id, lat, lng}')
const before = await fetch(`https://${cfg.projectId}.api.sanity.io/${cfg.apiVersion}/data/query/${cfg.dataset}?query=${q}`)
if (!before.ok) { console.error("ECHEC lecture", before.status); process.exit(1) }
const existing = new Map(((await before.json()).result ?? []).map((d) => [d._id, d]))

const token = readFileSync(process.env.SANITY_TOKEN_FILE, "utf8").trim()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let created = 0, patched = 0
for (const d of docs) {
  const ex = existing.get(d._id)
  const mutation = ex
    ? { patch: { id: d._id, set: { ...d, _id: undefined, _type: undefined }, ...(ex.lat !== undefined || ex.lng !== undefined ? { unset: ["lat", "lng"] } : {}) } }
    : { createIfNotExists: d }
  if (ex) delete mutation.patch.set._id, delete mutation.patch.set._type
  const res = await fetch(`https://${cfg.projectId}.api.sanity.io/${cfg.apiVersion}/data/mutate/${cfg.dataset}`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify({ mutations: [mutation] }), // 1 mutation par transaction, 50 ms entre appels
  })
  const json = await res.json()
  if (!res.ok) { console.error("ECHEC", d._id, res.status, JSON.stringify(json).slice(0, 400)); process.exit(1) }
  ex ? patched++ : created++
  await sleep(50)
}
console.log("import ok:", created, "cree(s),", patched, "mis a jour (patch champs importes)")
