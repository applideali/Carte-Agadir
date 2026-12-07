// Correspondance ligne du jeu de depart -> document Sanity. Implementation UNIQUE :
// utilisee par scripts/import-sanity.mjs et par src/adapters/sanity/serialize.ts (site, test de contrat).
// Validation : id, nom latin et categorie obligatoires, lat/lng finies ; rien n'est invente.

// ligne brute -> forme validee (equivalent leger de parseRows cote scripts)
// nameFields = champs de nom localises actifs (config des langues, jamais en dur cote site)
export function osmRowToPlace(r, i, resolveCategory, nameFields = ["ar"]) {
  const category = resolveCategory(r.categorie?.trim())
  if (!r.id || !r.nom?.trim() || !category) throw new Error(`ligne invalide a l'index ${i}`)
  const lat = Number(r.lat); const lng = Number(r.lon)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) throw new Error(`lat/lng invalides a l'index ${i}`)
  const name = [{ _key: "latin", value: r.nom.trim() }]
  for (const f of nameFields) { const v = r[`nom_${f}`]?.trim(); if (v) name.push({ _key: f, value: v }) }
  const photo = r.photo_url?.trim()
  return {
    id: `osm-${r.id}`, category, zone: "agadir", name, lat, lng,
    photos: photo ? [{ _key: "photo-0", url: photo, credit: r.photo_credit?.trim() || null }] : [],
    ...(r.modele_3d_url?.trim() ? { model3d: { url: r.modele_3d_url.trim() } } : {}),
  }
}

// forme validee + ligne brute -> document Sanity (assemblage des champs, exemple marque)
export function osmPlaceToDoc(p, r) {
  return {
    _type: "place", _id: `place-${p.id}`, id: p.id, category: p.category, zone: p.zone ?? "agadir",
    name: p.name, location: { _type: "geopoint", lat: p.lat, lng: p.lng }, example: true,
    ...(p.photos.length ? { photos: p.photos } : {}),
    ...(p.model3d ? { model3d: p.model3d } : {}),
    ...(r.source?.trim() ? { source: r.source.trim() } : {}),
    ...(r.url?.trim() ? { sourceUrl: r.url.trim() } : {}),
    ...(r.licence?.trim() ? { licence: r.licence.trim() } : {}),
    ...(r.date_extraction?.trim() ? { extractionDate: r.date_extraction.trim() } : {}),
  }
}

export function osmRowsToDocs(rows, resolveCategory, nameFields = ["ar"]) {
  return rows.map((r, i) => osmPlaceToDoc(osmRowToPlace(r, i, resolveCategory, nameFields), r))
}
