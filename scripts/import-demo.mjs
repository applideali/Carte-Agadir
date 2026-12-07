// Import des lieux de demonstration reels (data/lieux_demo.json, decision d'Ali du 7 dec).
// Meme validation que l'import Excel : categorie de la config, zone agadir avec rectangle de config,
// doublon de nom ou a moins de 50 m = NON importe, signale. demo=true, example=false.
// Usage : node scripts/import-demo.mjs          (essai a blanc, rapport seul)
//         SANITY_TOKEN_FILE=/chemin node scripts/import-demo.mjs --write
import { readFileSync, writeFileSync } from "node:fs"
import { SANITY, PATHS } from "./lib/config.mjs"
import { norm } from "./lib/text.mjs"
import { distMeters } from "./lib/geo.mjs"
import { sanityQuery, mutateOneByOne } from "./lib/sanityClient.mjs"

const rows = JSON.parse(readFileSync(new URL("../data/lieux_demo.json", import.meta.url), "utf8")).rows
const cats = JSON.parse(readFileSync(new URL("../config/categories.json", import.meta.url), "utf8")).categories
const zones = JSON.parse(readFileSync(new URL("../config/zones.json", import.meta.url), "utf8")).zones
const bbox = Object.fromEntries(zones.map((z) => [z.id, z.bbox]))
const resolve = (label) => cats.find((c) => c.id === label || (c.sourceLabels ?? []).includes(label))?.id ?? null
const WRITE = process.argv.includes("--write")

const existing = await sanityQuery(SANITY, '*[_type == "place"]{_id, name, location}')
const byNormName = new Map()
const points = []
for (const d of existing) {
  const latin = (d.name ?? []).find((n) => n._key === "latin")?.value
  if (latin) byNormName.set(norm(latin), d._id)
  if (d.location && Number.isFinite(d.location.lat)) points.push({ _id: d._id, lat: d.location.lat, lng: d.location.lng })
}

const report = { importees: [], doublons: [], refusees: [] }
const mutations = []
for (const r of rows) {
  const category = resolve(r.categorie?.trim())
  const lat = Number(r.lat), lng = Number(r.lon)
  const refuse = []
  if (!r.id || !r.nom?.trim()) refuse.push("id/nom")
  if (!category) refuse.push(`categorie inconnue "${r.categorie ?? ""}"`)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) refuse.push("lat/lng")
  const b = bbox.agadir
  if (Number.isFinite(lat) && !(lat >= b.minLat && lat <= b.maxLat && lng >= b.minLng && lng <= b.maxLng)) refuse.push("hors zone agadir")
  if (refuse.length) { report.refusees.push(`${r.nom} : ${refuse.join(", ")}`); continue }
  const dups = []
  if (byNormName.has(norm(r.nom))) dups.push(`nom de ${byNormName.get(norm(r.nom))}`)
  for (const p of points) if (distMeters({ lat, lng }, p) < 50) dups.push(`<50 m de ${p._id}`)
  if (dups.length) { report.doublons.push(`${r.nom} ~ ${dups.join(" , ")}`); continue }
  const id = `x-demo-${r.id}`
  mutations.push({ createIfNotExists: {
    _type: "place", _id: `place-${id}`, id, category, zone: "agadir",
    name: [{ _key: "latin", value: r.nom.trim() }],
    location: { _type: "geopoint", lat, lng },
    locationSource: r.locationSource ?? "adresse",
    demo: true, example: false,
    ...(r.source ? { source: r.source } : {}), ...(r.url ? { sourceUrl: r.url } : {}),
    extractionDate: "2026-12-07",
  } })
  report.importees.push(`${r.categorie} / ${r.nom}`)
}

writeFileSync(`${PATHS.outDir}/import-demo-report.json`, JSON.stringify(report, null, 1))
console.log(JSON.stringify(Object.fromEntries(Object.entries(report).map(([k, v]) => [k, v.length]))))

if (WRITE && mutations.length) {
  await mutateOneByOne(SANITY, mutations, (i, n) => { if (i % 10 === 9) console.log("mutation", i + 1, "/", n) })
  console.log("import demo ok:", mutations.length, "mutations une a une")
} else if (!WRITE) console.log("essai a blanc : rien d'ecrit (relancer avec --write)")
