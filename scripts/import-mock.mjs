// Jeu "mock data" : envoie les photos Commons comme assets Sanity et enrichit les lieux (decision Ali, 8 dec).
// Ne remplace jamais une valeur deja saisie (setIfMissing). Essai a blanc par defaut.
// Usage : node scripts/import-mock.mjs | SANITY_TOKEN_FILE=/chemin node scripts/import-mock.mjs --write
import { readFileSync } from "node:fs"
import { SANITY } from "./lib/config.mjs"
import { sanityQuery, mutateOneByOne } from "./lib/sanityClient.mjs"

const data = JSON.parse(readFileSync(new URL("../data/mock-data.json", import.meta.url), "utf8"))
const WRITE = process.argv.includes("--write")
const token = WRITE ? readFileSync(process.env.SANITY_TOKEN_FILE, "utf8").trim() : null
const intl = (o) => Object.entries(o).map(([k, v]) => ({ _key: k, value: v }))
const tagsOf = (list) => list.map((t) => intl(t))
const badge = (tags = []) => [...tagsOf(tags), intl(data.demoTag), intl(data.demoPhotoTag)]
const key = (s) => s.replace(/[^a-z0-9]/gi, "").slice(0, 12)

const existing = new Map((await sanityQuery(SANITY, '*[_type=="place"]{_id,photos,hours,phone,website,address,description}')).map((d) => [d._id, d]))
const urls = new Map()
async function upload(file) {
  if (urls.has(file)) return urls.get(file)
  if (!WRITE) { urls.set(file, `https://cdn.sanity.io/images/${SANITY.projectId}/${SANITY.dataset}/<${file}>`); return urls.get(file) }
  const body = readFileSync(new URL(`../data/mock-photos/${file}`, import.meta.url))
  const res = await fetch(`https://${SANITY.projectId}.api.sanity.io/${SANITY.apiVersion}/assets/images/${SANITY.dataset}?filename=${file}`, {
    method: "POST", headers: { "content-type": "image/jpeg", authorization: `Bearer ${token}` }, body })
  const j = await res.json()
  if (!res.ok || !j.document?.url) { console.error("ECHEC upload", file, res.status, JSON.stringify(j).slice(0, 300)); process.exit(1) }
  urls.set(file, j.document.url); return j.document.url
}
const photos = async (list) => Promise.all(list.map(async (p) => ({ _key: key(p.file), url: await upload(p.file), credit: `${p.author}, ${p.licence}, Wikimedia Commons` })))

const mutations = [], report = []
for (const [id, p] of Object.entries(data.patches)) {
  const _id = `place-${id}`, cur = existing.get(_id)
  if (!cur) { report.push(`ABSENT ${_id} : ignore`); continue }
  const set = { mockData: true }
  if (!cur.photos?.length) set.photos = await photos(p.photos)
  for (const f of ["hours", "address", "description"]) if (p[f] && !cur[f]?.length) set[f] = intl(p[f])
  for (const f of ["phone", "website"]) if (p[f] && !cur[f]) set[f] = p[f]
  if (p.tags || p.photos) set.tags = badge(p.tags)
  mutations.push({ patch: { id: _id, set } }); report.push(`patch ${_id} : ${Object.keys(set).join(",")}`)
}
for (const a of data.additions) {
  const doc = { _type: "place", _id: `place-${a.id}`, id: a.id, category: a.category, zone: "agadir",
    name: intl(a.name), location: { _type: "geopoint", lat: a.lat, lng: a.lng }, locationSource: "adresse",
    mockData: true, demo: false, example: false, photos: await photos(a.photos), tags: badge(a.tags),
    extractionDate: "2026-12-08", source: "Mock data (Wikimedia Commons pour les photos)" }
  for (const f of ["description", "hours", "capacity", "cuisine"]) if (a[f]) doc[f] = intl(a[f])
  if (a.stars != null) doc.stars = a.stars
  if (a.services) doc.services = a.services
  mutations.push({ createIfNotExists: doc }); report.push(`create ${doc._id} : ${doc.photos.length} photos`)
}
console.log(report.join("\n"), `\n${mutations.length} mutations, ${urls.size} images`)
if (WRITE) { await mutateOneByOne(SANITY, mutations); console.log("import mock ok") } else console.log("essai a blanc : rien d'ecrit")
