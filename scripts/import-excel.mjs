// Import des 3 feuilles de l'Excel client (Karim Dahb) EN PLUS des 20 lieux OSM, sans jamais supprimer.
// Regles (verdicts de Hicham, confirmes par Ali le 7 dec) :
// - id stable = feuille + nom normalise (jamais le numero de ligne) ; reimport idempotent (createIfNotExists ; verdict Hicham : jamais createOrReplace en rejeu, il effacerait les corrections faites a la main dans le Studio)
// - doublon exact (meme nom normalise qu'un document existant) = on reprend l'id du document existant
//   et on ajoute les attributs de l'Excel SANS ecraser les valeurs deja saisies
// - quasi-doublon (nom proche ou position a moins de 50 m) = signale au rapport, NON importe
// - position : locationSource = lien (coordonnees dans le lien) ou adresse (Nominatim), "position estimee" tant que non verifiee
// - les lignes sans position sont importees sans location (la carte ne lit que defined(location))
// - tarifs illisibles = signales "a relire", jamais traduits a la main
// Usage : node scripts/import-excel.mjs          (essai a blanc, rapport seul)
//         SANITY_TOKEN_FILE=/chemin node scripts/import-excel.mjs --write
import { readFileSync, writeFileSync } from "node:fs"

const cfg = { projectId: "t8syjk0l", dataset: "production", apiVersion: "v2025-02-19" }
const full = JSON.parse(readFileSync("/tmp/excel-full.json", "utf8"))
const geo = JSON.parse(readFileSync("/tmp/geocode-cache.json", "utf8"))
const zones = JSON.parse(readFileSync(new URL("../config/zones.json", import.meta.url), "utf8")).zones
const bbox = Object.fromEntries(zones.map((z) => [z.id, z.bbox]))
const WRITE = process.argv.includes("--write")

const norm = (s) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "")
const slug = (s) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
const sheetSlug = { "Hotels": "hotels", "Hotels Souss Massa": "hotels-souss-massa", "Restaurants": "restaurants" }
const isLink = (s) => /^https?:/i.test(s ?? "") || /^[\w.]*google\.com\/maps|^[\w.]*bing\.com\/maps/i.test(s ?? "")

function lev(a, b) {
  const m = a.length, n = b.length
  if (Math.abs(m - n) > 2) return 3
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)])
  for (let j = 1; j <= n; j++) d[0][j] = j
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[m][n]
}
const dist = (a, b) => {
  const R = 6371000, rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

function parsePrice(text) {
  if (!text) return { none: true }
  const m = String(text).match(/(\d[\d\s\u202f]*[.,]?\d*)\s*(€|eur(?:os?)?|dh(?:s)?|dirhams?|mad)/i)
  if (!m) return { unreadable: true }
  const amount = Number(m[1].replace(/[\s\u202f]/g, "").replace(",", "."))
  if (!Number.isFinite(amount) || amount <= 0) return { unreadable: true }
  const eur = /€|eur/i.test(m[2])
  return { priceFrom: { amount, currency: eur ? "EUR" : "MAD", indicative: true } }
}

// documents existants (lecture publique, tous les champs pour la fusion sans ecrasement)
const q = encodeURIComponent('*[_type == "place"]')
const res = await fetch(`https://${cfg.projectId}.api.sanity.io/${cfg.apiVersion}/data/query/${cfg.dataset}?query=${q}`)
if (!res.ok) { console.error("ECHEC lecture", res.status); process.exit(1) }
const existing = (await res.json()).result ?? []
const byNormName = new Map()
for (const d of existing) {
  const latin = (d.name ?? []).find((n) => n._key === "latin")?.value
  if (latin) byNormName.set(norm(latin), d)
}
const points = existing.filter((d) => d.location && Number.isFinite(d.location.lat))

const SERVICE_COLS = ["piscine", "spa", "conferences", "restaurants", "sport"]
const oui = (v) => typeof v === "string" && /^oui/i.test(v.trim())
const intl = (v) => [{ _key: "latin", value: v }]

const report = { importees: [], maj: [], refusees: [], sansPosition: [], horsZone: [], zoneRectifiee: [], doublonsExact: [], quasiDoublons: [], tarifsARelire: [], geocodageDouteux: [], ignorees: [] }
const ndjson = []
const mutations = []
const batchNames = [] // pour quasi-doublons internes au lot

for (const r of full) {
  const zone = r.zone ?? (r.sheet === "Hotels Souss Massa" ? "souss-massa" : "agadir")
  const category = r.sheet === "Restaurants" ? "restaurants" : "hebergement"
  const g = geo[r.key]
  // un geocodage Nominatim hors region Souss-Massa contredit l'Excel (Agadir + Souss Massa) : position ecartee, a relire
  const suspectRegion = g && g.lat != null && g.locationSource === "adresse" && g.display && !g.display.includes("Souss-Massa")
  const positioned = g && g.lat != null && !g.suspect && !suspectRegion
  if (g?.suspect || suspectRegion) report.geocodageDouteux.push(`${r.sheet} / ${r.nom} : ${g.display}`)
  const nameN = norm(r.nom)
  const id = `x-${sheetSlug[r.sheet]}-${slug(r.nom)}`

  // attributs de l'Excel (vides = absents)
  const attrs = {}
  if (category === "hebergement") {
    const stars = Number.parseFloat(r.etoiles ?? "")
    if (Number.isFinite(stars)) attrs.stars = stars
    if (r.chambres && r.chambres !== "-") attrs.capacity = intl(r.chambres)
    const services = SERVICE_COLS.filter((c) => oui(r[c]))
    if (services.length) attrs.services = services
  }
  if (r.cuisine) attrs.cuisine = intl(r.cuisine)
  if (r.adresse && !isLink(r.adresse)) attrs.address = intl(r.adresse)
  if (r.telephone) attrs.phone = r.telephone.replace(/\n/g, " ").trim()
  if (r.email) attrs.email = r.email.replace(/\s/g, "")
  if (r.siteweb && /^https?:/i.test(r.siteweb)) attrs.website = r.siteweb
  const p = parsePrice(r.tarifs)
  if (p.unreadable) report.tarifsARelire.push(`${r.sheet} / ${r.nom} : ${r.tarifs}`)
  if (p.priceFrom) attrs.priceFrom = p.priceFrom

  // doublon exact : meme nom normalise qu'un document existant
  const dup = byNormName.get(nameN)
  if (dup) {
    // fusion : on n'ajoute que ce qui est absent du document existant, jamais d'ecrasement
    const patch = {}
    for (const [k, v] of Object.entries(attrs)) if (dup[k] == null) patch[k] = v
    if (!dup.zone) patch.zone = zone
    if (!dup.locationSource && dup.location) patch.locationSource = "OSM"
    if (Object.keys(patch).length) {
      mutations.push({ patch: { id: dup._id, set: patch } })
      report.maj.push(`${r.sheet} / ${r.nom} -> ${dup._id} (+${Object.keys(patch).join(",")})`)
    } else report.ignorees.push(`${r.sheet} / ${r.nom} : doublon exact de ${dup._id}, rien a ajouter`)
    report.doublonsExact.push(`${r.sheet} / ${r.nom} = ${dup._id}`)
    continue
  }

  // quasi-doublon : nom proche (levenshtein <= 2) ou position a moins de 50 m ; signale, NON importe
  const near = []
  for (const d of existing) {
    const latin = (d.name ?? []).find((n) => n._key === "latin")?.value
    if (!latin) continue
    const ln = norm(latin)
    if (ln.length >= 6 && nameN.length >= 6 && (ln.includes(nameN) || nameN.includes(ln) || lev(ln, nameN) <= 2)) near.push(`${d._id} (${latin})`)
  }
  for (const bn of batchNames) {
    if (bn === nameN) near.push(`lot Excel (meme nom, autre feuille)`)
    else if (bn.length >= 6 && nameN.length >= 6 && (bn.includes(nameN) || nameN.includes(bn) || lev(bn, nameN) <= 2)) near.push(`lot Excel (${bn})`)
  }
  if (positioned) {
    const me = { lat: g.lat, lng: g.lng }
    for (const d of points) if (dist(me, d.location) < 50) near.push(`${d._id} (<50 m)`)
  }
  if (near.length) {
    report.quasiDoublons.push(`${r.sheet} / ${r.nom} ~ ${[...new Set(near)].join(" , ")}`)
    continue
  }

  let docZone = zone
  const mkDoc = (z) => ({
    _type: "place", _id: `place-${id}`, id, category, zone: z,
    name: intl(r.nom), example: false,
    source: "Excel client (Karim Dahb)", extractionDate: "2026-12-07",
    ...(positioned ? { location: { _type: "geopoint", lat: g.lat, lng: g.lng }, locationSource: g.locationSource } : {}),
    ...attrs,
  })
  if (positioned) {
    const inside = (zid) => { const b = bbox[zid]; return g.lat >= b.minLat && g.lat <= b.maxLat && g.lng >= b.minLng && g.lng <= b.maxLng }
    if (!inside(zone) && inside(zone === "agadir" ? "souss-massa" : "agadir")) {
      // la position contredit la feuille mais valide l'autre rectangle de config : zone rectifiee, jamais silencieux
      report.zoneRectifiee.push(`${r.sheet} / ${r.nom} : ${zone} -> ${zone === "agadir" ? "souss-massa" : "agadir"} (${g.lat}, ${g.lng})`)
      docZone = zone === "agadir" ? "souss-massa" : "agadir"
    } else if (!inside(zone)) report.horsZone.push(`${r.sheet} / ${r.nom} (${g.lat}, ${g.lng} hors ${zone})`)
  } else report.sansPosition.push(`${r.sheet} / ${r.nom}`)
  const doc = mkDoc(docZone)
  // validation appliquee par le script (la validation du schema n'a lieu que dans le Studio) :
  const refuse = []
  if (!doc.id) refuse.push("id")
  if (!doc.category) refuse.push("category")
  if (!doc.zone || !bbox[doc.zone]) refuse.push("zone")
  if (!doc.name?.some((n) => n._key === "latin" && n.value.trim())) refuse.push("nom latin")
  for (const ph of doc.photos ?? []) if (!ph.credit?.trim()) refuse.push("credit photo")
  if (refuse.length) { report.refusees.push(`${r.sheet} / ${r.nom} : ${refuse.join(", ")}`); continue }
  batchNames.push(nameN)
  mutations.push({ createIfNotExists: doc })
  ndjson.push(doc)
  report.importees.push(`${r.sheet} / ${r.nom}`)
}

writeFileSync("/tmp/import-excel-report.json", JSON.stringify(report, null, 1))
writeFileSync("/tmp/import-excel.ndjson", ndjson.map((d) => JSON.stringify(d)).join("\n") + "\n")
console.log(JSON.stringify(Object.fromEntries(Object.entries(report).map(([k, v]) => [k, v.length]))))
console.log("mutations:", mutations.length)

if (WRITE) {
  const token = readFileSync(process.env.SANITY_TOKEN_FILE, "utf8").trim()
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  for (let i = 0; i < mutations.length; i++) {
    const res = await fetch(`https://${cfg.projectId}.api.sanity.io/${cfg.apiVersion}/data/mutate/${cfg.dataset}`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify({ mutations: [mutations[i]] }), // 1 mutation par transaction (verdict Hicham, limite officielle 25/s)
    })
    const json = await res.json()
    if (!res.ok) { console.error("ECHEC a la mutation", i, res.status, JSON.stringify(json).slice(0, 400)); process.exit(1) }
    if (i % 25 === 24) console.log("mutation", i + 1, "/", mutations.length)
    await sleep(50)
  }
  console.log("import ok:", mutations.length, "mutations une a une")
} else console.log("essai a blanc : rien d'ecrit (relancer avec --write)")
