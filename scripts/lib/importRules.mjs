// Regles d'import partagees, extraites de import-excel.mjs (reserve R2 d'Hicham) : pures et testees.
import { writeFileSync } from "node:fs"
import { norm, lev } from "./text.mjs"
import { distMeters } from "./geo.mjs"

// Quasi-doublons : nom proche (inclusion ou levenshtein <= 2, noms d'au moins 6 lettres normalisees)
// contre les documents existants et le lot en cours, ou position a moins de 50 m. Signales, NON importes.
export function findDuplicates({ nameN, existing, batchNames = [], position = null }) {
  const near = []
  for (const d of existing) {
    const latin = (d.name ?? []).find((n) => n._key === "latin")?.value
    if (!latin) continue
    const ln = norm(latin)
    if (ln.length >= 6 && nameN.length >= 6 && (ln.includes(nameN) || nameN.includes(ln) || lev(ln, nameN) <= 2)) near.push(`${d._id} (${latin})`)
  }
  for (const bn of batchNames) {
    if (bn === nameN) near.push("lot Excel (meme nom, autre feuille)")
    else if (bn.length >= 6 && nameN.length >= 6 && (bn.includes(nameN) || nameN.includes(bn) || lev(bn, nameN) <= 2)) near.push(`lot Excel (${bn})`)
  }
  if (position) {
    for (const d of existing) {
      if (d.location && Number.isFinite(d.location.lat) && distMeters(position, d.location) < 50) near.push(`${d._id} (<50 m)`)
    }
  }
  return [...new Set(near)]
}

// Zone d'un point : gardee si dans son rectangle de config, rectifiee si dans l'autre (jamais silencieux), hors zone sinon.
export function resolveZone(zone, lat, lng, bbox) {
  const inside = (zid) => { const b = bbox[zid]; return !!b && lat >= b.minLat && lat <= b.maxLat && lng >= b.minLng && lng <= b.maxLng }
  if (inside(zone)) return { zone, rectified: false, horsZone: false }
  const other = zone === "agadir" ? "souss-massa" : "agadir"
  if (inside(other)) return { zone: other, rectified: true, horsZone: false }
  return { zone, rectified: false, horsZone: true }
}

// Rapport d'import : JSON lisible + ndjson des documents crees (preuve rejouable).
export function writeReport(outDir, base, report, ndjson) {
  writeFileSync(`${outDir}/${base}-report.json`, JSON.stringify(report, null, 1))
  writeFileSync(`${outDir}/${base}.ndjson`, ndjson.map((d) => JSON.stringify(d)).join("\n") + "\n")
}
