// Import du jeu de depart (20 lieux OSM, marques exemple=true, decision d'Ali du 7 dec) vers le projet Sanity "Carte Agadir".
// Usage : SANITY_TOKEN_FILE=/chemin/du/jeton node scripts/import-sanity.mjs
// Le jeton (ecriture, usage unique) ne vit que dans le fichier pointe, jamais dans le depot.
// Mapping ligne -> document : scripts/lib/placeDocs.mjs, implementation unique partagee avec
// src/adapters/sanity/serialize.ts (prouvee par le test de contrat).
import { writeFileSync } from "node:fs"
import { readFileSync } from "node:fs"
import { SANITY, PATHS } from "./lib/config.mjs"
import { osmRowsToDocs } from "./lib/placeDocs.mjs"
import { sanityQuery, mutateOneByOne } from "./lib/sanityClient.mjs"

const rows = JSON.parse(readFileSync(new URL("../data/lieux_agadir.json", import.meta.url), "utf8")).rows
const cats = JSON.parse(readFileSync(new URL("../config/categories.json", import.meta.url), "utf8")).categories
const resolve = (label) => cats.find((c) => c.id === label || (c.sourceLabels ?? []).includes(label))?.id ?? null

const docs = osmRowsToDocs(rows, resolve)

writeFileSync(`${PATHS.outDir}/sanity-docs.json`, JSON.stringify(docs, null, 1))
writeFileSync(`${PATHS.outDir}/import-osm.ndjson`, docs.map((d) => JSON.stringify(d)).join("\n") + "\n")

// Verdict Hicham : jamais createOrReplace en rejeu. Document absent = createIfNotExists ;
// document existant = patch limite aux champs importes + retrait des anciens champs lat/lng de mon import precedent.
const existing = new Map((await sanityQuery(SANITY, '*[_type == "place"]{_id, lat, lng}')).map((d) => [d._id, d]))

const mutations = docs.map((d) => {
  const ex = existing.get(d._id)
  if (!ex) return { createIfNotExists: d }
  const set = { ...d }; delete set._id; delete set._type
  return { patch: { id: d._id, set, ...(ex.lat !== undefined || ex.lng !== undefined ? { unset: ["lat", "lng"] } : {}) } }
})
const created = docs.filter((d) => !existing.has(d._id)).length
await mutateOneByOne(SANITY, mutations)
console.log("import ok:", created, "cree(s),", mutations.length - created, "mis a jour (patch champs importes)")
