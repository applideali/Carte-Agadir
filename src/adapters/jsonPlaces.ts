import raw from "../../data/lieux_agadir.json"
import { resolveCategoryId, type CategoryDef } from "../domain/categories"
import type { Place } from "../domain/types"
import { CATEGORY_DEFS } from "../config/categories"
import { LANGUAGES } from "../config/languages"
import type { LanguageSet } from "../domain/languages"
import type { PlaceRepository } from "../usecases/ports"

export interface Row { id: string; nom: string; [column: string]: string | undefined;  categorie: string; lat: string; lon: string; url?: string; source?: string; photo_url?: string; photo_credit?: string; modele_3d_url?: string }

/** Une ligne invalide est rejetee avec son index. Rien n'est invente : les champs absents restent absents. */
export function parseRows(json: unknown, defs: CategoryDef[] = CATEGORY_DEFS, langs: LanguageSet = LANGUAGES): Place[] {
  const rows = (json as { rows?: Row[] })?.rows
  if (!Array.isArray(rows)) throw new Error("rows manquant")
  return rows.map((r, i) => {
    const category = resolveCategoryId(defs, r.categorie)
    const lat = Number(r.lat)
    const lng = Number(r.lon)
    if (!category && r.id && r.nom?.trim()) throw new Error(`categorie inconnue "${r.categorie ?? ""}" (ligne ${i}, lieu ${r.id}) : l'ajouter dans config/categories.json`)
    if (!r.id || !r.nom?.trim() || !category || !Number.isFinite(lat) || !Number.isFinite(lng)) throw new Error(`ligne invalide a l'index ${i}`)
    const names: Record<string, string> = {}
    for (const l of langs.active) if (l.nameField) { const v = r[`nom_${l.nameField}`]?.trim(); if (v) names[l.nameField] = v }
    const photo = r.photo_url?.trim()
    const m3d = r.modele_3d_url?.trim()
    return {
      id: `osm-${r.id}`, category, name: { latin: r.nom.trim(), ...names }, lat, lng,
      photos: photo ? [{ url: photo, credit: r.photo_credit?.trim() || null }] : [],
      ...(m3d ? { model3d: { url: m3d } } : {}),
      example: true, // decision d'Ali (7 dec) : les 20 lieux OSM sont le jeu d'exemple
    }
  })
}

export const jsonPlaceRepository: PlaceRepository = {
  async all() {
    return parseRows(raw)
  },
}
